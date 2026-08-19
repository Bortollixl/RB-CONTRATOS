import { Docxtemplater } from 'docxtemplater'
import { PizZip } from 'pizzip'
import mammoth from 'mammoth'
import { execFile } from 'child_process'
import { promisify } from 'util'
import { writeFile, unlink, mkdir, rm, readFile } from 'fs/promises'
import { join } from 'path'
import { tmpdir } from 'os'
import { Document, Paragraph, TextRun, Packer, Header, Footer, AlignmentType, PageNumber } from 'docx'

import {
  TemplateVariable,
  FieldMapping,
  GenerateRequest,
  GenerateResult,
  PreviewResult,
  VariableExtractionResult,
  TemplateRecord,
  MappingRecord,
  TemplateListResult,
  DocumentTemplateServiceConfig,
  DEFAULT_TEMPLATE_CONFIG,
} from './types'
import {
  TemplateNotFoundError,
  InvalidTemplateError,
  CorruptedDocumentError,
  VariableExtractionError,
  DuplicateVariableError,
  RenderError,
  LibreOfficeError,
  StorageError,
  ValidationError,
} from './errors'
import {
  uploadTemplateFile,
  downloadTemplateFile,
  deleteTemplateFile,
  saveTemplateRecord,
  getTemplateRecord,
  listTemplateRecords,
  saveFieldMappings,
  getFieldMappings,
  deleteFieldMappings,
} from './template-storage'
import { extractVariables } from './variable-extractor'
import { generateDocx } from './docx-generator'
import { convertDocxToHtml } from './html-preview'
import { convertDocxToPdf, isLibreOfficeAvailable } from './pdf-converter'
import { validateFieldMappings, autoMapVariables, getAvailableFields } from './field-mapper'

const execFileAsync = promisify(execFile)

export class DocumentTemplateService {
  private config: DocumentTemplateServiceConfig
  private sb?: ReturnType<typeof import('@supabase/supabase-js').createClient>

  constructor(config?: Partial<DocumentTemplateServiceConfig>, sb?: ReturnType<typeof import('@supabase/supabase-js').createClient>) {
    this.config = { ...DEFAULT_TEMPLATE_CONFIG, ...config }
    this.sb = sb
  }

  private async getSb() {
    if (this.sb) return this.sb
    return await import('@/lib/supabase/server').then((m) => m.createClient())
  }

  async uploadTemplate(
    file: Buffer,
    fileName: string,
    mimeType: string,
    userId: string,
    name?: string
  ): Promise<TemplateRecord> {
    this.validateFile(file, fileName, mimeType)

    const originalName = name ?? fileName
    const { path: storagePath, url } = await uploadTemplateFile(file, fileName, mimeType, userId)

    const templateId = this.generateId()
    const now = new Date().toISOString()

    const record: TemplateRecord = {
      id: templateId,
      name: originalName,
      file_name: fileName,
      original_name: originalName,
      mime_type: mimeType,
      size_bytes: file.length,
      created_at: now,
      updated_at: now,
      created_by: userId,
      contract_id: null,
      is_active: true,
      storage_path: storagePath,
    }

    await saveTemplateRecord(record)
    return record
  }

  async extractVariables(templateId: string): Promise<VariableExtractionResult> {
    const sb = await this.getSb()
    const { data: template, error } = await sb.from('document_templates').select('*').eq('id', templateId).single()
    if (error || !template) throw new TemplateNotFoundError(templateId)

    const buffer = await downloadTemplateFile(template.storage_path)
    return this.extractVariablesFromBuffer(buffer)
  }

  extractVariablesFromBuffer(buffer: Buffer): VariableExtractionResult {
    return extractVariables(buffer)
  }

  async saveFieldMapping(templateId: string, mappings: FieldMapping[]): Promise<MappingRecord[]> {
    const sb = await this.getSb()
    const { data: template, error } = await sb.from('document_templates').select('*').eq('id', templateId).single()
    if (error || !template) throw new TemplateNotFoundError(templateId)

    const validated = validateFieldMappings(mappings)
    await saveFieldMappings(templateId, validated)
    return validated as MappingRecord[]
  }

  async getFieldMappings(templateId: string): Promise<MappingRecord[]> {
    const sb = await this.getSb()
    const { data: template, error } = await sb.from('document_templates').select('*').eq('id', templateId).single()
    if (error || !template) throw new TemplateNotFoundError(templateId)

    return getFieldMappings(templateId)
  }

  async generateDocx(request: GenerateRequest): Promise<GenerateResult> {
    try {
      const sb = await this.getSb()
      const { data: template, error } = await sb.from('document_templates').select('*').eq('id', request.templateId).single()
      if (error || !template) throw new TemplateNotFoundError(request.templateId)

      const buffer = await downloadTemplateFile(template.storage_path)

      let data: Record<string, unknown> = {}
      if (request.contractId) {
        data = await this.fetchContractData(request.contractId)
      }

      let mappings: FieldMapping[]
      if (request.fieldMappings?.length) {
        mappings = request.fieldMappings
      } else {
        const { data: records, error: mappingsError } = await sb.from('template_field_mappings').select('*').eq('template_id', request.templateId).order('created_at', { ascending: true })
        if (mappingsError) throw new TemplateNotFoundError(request.templateId)
        mappings = (records ?? []).map((record: any) => ({
          templateVariable: record.template_variable,
          dataSource: record.data_source,
          fieldPath: record.field_path,
          label: record.label,
          required: record.required,
          defaultValue: record.default_value ?? undefined,
        }))
      }

      const docxBuffer = generateDocx(buffer, data, mappings)

      return {
        success: true,
        fileBuffer: docxBuffer,
        fileName: `contrato-${request.contractId ?? template.name}.docx`,
        mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      }
    } catch (error) {
      if (error instanceof TemplateNotFoundError) throw error
      if (error instanceof RenderError) throw error
      throw new RenderError(`Failed to generate document: ${(error as Error).message}`, error)
    }
  }

  async previewDocx(templateId: string): Promise<PreviewResult> {
    const sb = await this.getSb()
    const { data: template, error } = await sb.from('document_templates').select('*').eq('id', templateId).single()
    if (error || !template) throw new TemplateNotFoundError(templateId)

    const buffer = await downloadTemplateFile(template.storage_path)
    return convertDocxToHtml(buffer)
  }

  async previewHtml(templateId: string): Promise<{ html: string; fileName: string }> {
    const result = await this.previewDocx(templateId)
    return { html: result.html, fileName: result.fileName }
  }

  async previewFilledHtml(templateId: string, contractId?: string): Promise<{ html: string }> {
    const sb = await this.getSb()
    const { data: template, error: templateError } = await sb.from('document_templates').select('*').eq('id', templateId).single()
    if (templateError || !template) throw new TemplateNotFoundError(templateId)

    const buffer = await downloadTemplateFile(template.storage_path)
    console.log('[previewFilledHtml] template buffer size:', buffer.length)

    let data: Record<string, unknown> = {}
    if (contractId) {
      data = await this.fetchContractData(contractId)
      console.log('[previewFilledHtml] contract data keys:', Object.keys(data))
    }

    const { data: mappings, error: mappingsError } = await sb.from('template_field_mappings').select('*').eq('template_id', templateId).order('created_at', { ascending: true })
    if (mappingsError) {
      console.error('[previewFilledHtml] mappings error:', mappingsError.message)
      throw new TemplateNotFoundError(templateId)
    }
    console.log('[previewFilledHtml] mappings count:', mappings?.length ?? 0)
    const fieldMappings = (mappings ?? []).map((record: any) => ({
      templateVariable: record.template_variable,
      dataSource: record.data_source,
      fieldPath: record.field_path,
      label: record.label,
      required: record.required,
      defaultValue: record.default_value ?? undefined,
    }))

    const docxBuffer = generateDocx(buffer, data, fieldMappings)
    console.log('[previewFilledHtml] docx buffer size:', docxBuffer.length)
    const result = await convertDocxToHtml(docxBuffer)
    console.log('[previewFilledHtml] html length:', result.html.length)
    return { html: result.html }
  }

  async convertPdf(templateId: string): Promise<GenerateResult> {
    const sb = await this.getSb()
    const { data: template, error } = await sb.from('document_templates').select('*').eq('id', templateId).single()
    if (error || !template) throw new TemplateNotFoundError(templateId)

    const buffer = await downloadTemplateFile(template.storage_path)

    const available = await isLibreOfficeAvailable()
    if (!available) {
      throw new LibreOfficeError('LibreOffice is not available on this server')
    }

    const { buffer: pdfBuffer, fileName } = await convertDocxToPdf(buffer, template.file_name)

    return {
      success: true,
      fileBuffer: pdfBuffer,
      fileName,
      mimeType: 'application/pdf',
    }
  }

  async download(templateId: string, format: 'docx' | 'pdf' = 'docx'): Promise<GenerateResult> {
    if (format === 'pdf') {
      return this.convertPdf(templateId)
    }

    const sb = await this.getSb()
    const { data: template, error } = await sb.from('document_templates').select('*').eq('id', templateId).single()
    if (error || !template) throw new TemplateNotFoundError(templateId)

    const buffer = await downloadTemplateFile(template.storage_path)

    return {
      success: true,
      fileBuffer: buffer,
      fileName: template.original_name,
      mimeType: template.mime_type,
    }
  }

  async listTemplates(page: number = 1, pageSize: number = 20): Promise<TemplateListResult> {
    const sb = await this.getSb()
    const from = (page - 1) * pageSize
    const { data, error, count } = await sb.from('document_templates').select('*', { count: 'exact' }).order('created_at', { ascending: false }).range(from, from + pageSize - 1)
    if (error) throw new StorageError(`Failed to list templates: ${error.message}`, error)
    return { templates: (data ?? []) as TemplateRecord[], total: count ?? 0, page, pageSize }
  }

  async deleteTemplate(templateId: string): Promise<void> {
    const sb = await this.getSb()
    const { data: template, error } = await sb.from('document_templates').select('*').eq('id', templateId).single()
    if (error || !template) throw new TemplateNotFoundError(templateId)

    await deleteTemplateFile(template.storage_path)
    await deleteFieldMappings(templateId)

    const { error: deleteError } = await sb.from('document_templates').delete().eq('id', templateId)
    if (deleteError) throw new StorageError(`Failed to delete template record: ${deleteError.message}`, deleteError)
  }

  async getAvailableFields(): Promise<ReturnType<typeof getAvailableFields>> {
    return getAvailableFields()
  }

  async autoMapVariables(
    templateId: string,
    variables: TemplateVariable[]
  ): Promise<FieldMapping[]> {
    const fields = getAvailableFields()
    return autoMapVariables(variables, fields)
  }

  async generateDocxFromHtml(html: string, fileName: string): Promise<Buffer> {
    try {
      const doc = new Document({
        sections: [{
          properties: {},
          headers: {
            default: new Header({
              children: [new Paragraph({
                children: [new TextRun({ text: 'GRUPO RB', bold: true, size: 28, color: '004270' })],
                alignment: AlignmentType.RIGHT,
              })],
            }),
          },
          footers: {
            default: new Footer({
              children: [new Paragraph({
                children: [new TextRun({ text: 'Página ', size: 18 }), new TextRun({ children: [PageNumber.CURRENT], size: 18 })],
                alignment: AlignmentType.CENTER,
              })],
            }),
          },
          children: this.htmlToDocxParagraphs(html),
        }],
      })

      const buffer = await Packer.toBuffer(doc)
      return buffer
    } catch (error) {
      throw new RenderError(`Failed to generate DOCX from HTML: ${(error as Error).message}`, error)
    }
  }

  private htmlToDocxParagraphs(html: string): Paragraph[] {
    const paragraphs: Paragraph[] = []
    const cleaned = html
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0)

    for (const line of cleaned) {
      paragraphs.push(
        new Paragraph({
          children: [new TextRun({ text: line, size: 22 })],
          spacing: { after: 120 },
        })
      )
    }

    return paragraphs.length > 0 ? paragraphs : [new Paragraph({ children: [new TextRun('')] })]
  }

  private validateFile(file: Buffer, fileName: string, mimeType: string): void {
    if (!file || file.length === 0) {
      throw new ValidationError('File is empty')
    }

    if (file.length > this.config.maxFileSize) {
      throw new ValidationError(`File size exceeds maximum allowed size of ${this.config.maxFileSize} bytes`, {
        size: file.length,
        maxSize: this.config.maxFileSize,
      })
    }

    const ext = fileName.split('.').pop()?.toLowerCase()
    if (ext !== 'docx') {
      throw new ValidationError('Only .docx files are allowed', { extension: ext })
    }

    if (!this.config.allowedMimeTypes.includes(mimeType)) {
      throw new ValidationError(`Invalid MIME type: ${mimeType}`, { mimeType })
    }
  }

  private async fetchContractData(contractId: string): Promise<Record<string, unknown>> {
    try {
      const sb = await this.getSb()
      const { data } = await sb.from('v_contratos_completo').select('*').eq('id', contractId).single()
      const result: Record<string, unknown> = (data as Record<string, unknown>) ?? {}

      const contract = (await sb.from('contratos').select('locador_id,imovel_id,empresa_id').eq('id', contractId).single()).data
      if (contract) {
        const { locador_id, imovel_id, empresa_id } = contract as any

        if (locador_id) {
          const { data: locador } = await sb.from('locadores').select('endereco,cep,municipio,estado').eq('id', locador_id).single()
          if (locador) {
            result.locador_endereco = (locador as any).endereco ?? null
            result.locador_cep = (locador as any).cep ?? null
            result.locador_municipio = (locador as any).municipio ?? null
            result.locador_estado = (locador as any).estado ?? null
          }
        }

        if (empresa_id) {
          const { data: empresa } = await sb.from('empresas').select('endereco,cep,municipio,estado').eq('id', empresa_id).single()
          if (empresa) {
            result.empresa_endereco = (empresa as any).endereco ?? null
            result.empresa_cep = (empresa as any).cep ?? null
            result.empresa_municipio = (empresa as any).municipio ?? null
            result.empresa_estado = (empresa as any).estado ?? null
          }
        }
      }

      return result
    } catch {
      return {}
    }
  }

  private generateId(): string {
    return `tpl_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`
  }
}