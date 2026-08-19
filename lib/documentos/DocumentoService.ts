import { createHash } from 'crypto'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'
import { createAdminClient } from '@/lib/supabase/server'
import type { Database } from '@/types/database.types'
import type { Json } from '@/types/database.types'
import { generateDocx } from '@/lib/document-template/docx-generator'
import { convertDocxToPdf } from '@/lib/document-template/pdf-converter'
import { downloadTemplateFile } from '@/lib/document-template/template-storage'
import { formatDate, formatCEP } from '@/lib/utils/formatters'
import type { TipoDocumento, StatusDocumento, EventoDocumento } from './types'
import type {
  DocumentoContrato,
  HistoricoDocumento,
  TemplateDocumento,
  DocumentoPayload,
  DocumentoGerado,
} from './types'
import { TIPOS_DOCUMENTO } from './constants'
import { uploadDocumentoFile, downloadDocumentoFile, getDocumentoSignedUrl } from './documento-storage'

type Db = Database['public']
type TablesInsert<T extends keyof Db['Tables']> = Db['Tables'][T]['Insert']

const DOCX_MIMETYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
const PDF_MIMETYPE = 'application/pdf'

function getSb() {
  return createAdminClient()
}

export class DocumentoService {
  private static instance: DocumentoService

  static getInstance(): DocumentoService {
    if (!DocumentoService.instance) {
      DocumentoService.instance = new DocumentoService()
    }
    return DocumentoService.instance
  }

  async listarDocumentos(contratoId: string): Promise<DocumentoContrato[]> {
    const sb = await getSb()
    const { data, error } = await sb
      .from('documentos_contrato')
      .select('*')
      .eq('contrato_id', contratoId)
      .order('tipo_documento', { ascending: true })
      .order('numero', { ascending: true })
      .order('versao', { ascending: false })
    if (error) throw new Error(`Failed to list documents: ${error.message}`)
    return (data ?? []) as unknown as DocumentoContrato[]
  }

  async buscarDocumento(id: string): Promise<DocumentoContrato> {
    const sb = await getSb()
    const { data, error } = await sb.from('documentos_contrato').select('*').eq('id', id).single()
    if (error || !data) throw new Error(`Documento ${id} não encontrado`)
    return data as unknown as DocumentoContrato
  }

  async buscarDocumentoCompleto(id: string): Promise<{
    documento: DocumentoContrato
    historico: HistoricoDocumento[]
    template: TemplateDocumento | null
  }> {
    const sb = await getSb()
    const { data: doc, error } = await sb.from('documentos_contrato').select('*').eq('id', id).single()
    if (error || !doc) throw new Error(`Documento ${id} não encontrado`)

    const { data: historico } = await sb
      .from('historico_documentos')
      .select('*')
      .eq('documento_id', id)
      .order('created_at', { ascending: true })

    let template: TemplateDocumento | null = null
    const d = doc as unknown as DocumentoContrato
    if (d.template_id) {
      const { data: tpl } = await sb.from('document_templates').select('*').eq('id', d.template_id).single()
      template = (tpl ?? null) as unknown as TemplateDocumento | null
    }

    return {
      documento: d,
      historico: (historico ?? []) as unknown as HistoricoDocumento[],
      template,
    }
  }

  async criarDocumento(
    contratoId: string,
    payload: DocumentoPayload,
    usuarioId?: string | null
  ): Promise<DocumentoContrato> {
    const sb = await getSb()

    const numero = payload.numero ?? null
    const versao = 1
    const dataEmissao = payload.data_emissao ?? new Date().toISOString().split('T')[0]

    const insert: TablesInsert<'documentos_contrato'> = {
      contrato_id: contratoId,
      tipo_documento: payload.tipo_documento,
      titulo: payload.titulo,
      numero,
      versao,
      status: 'RASCUNHO',
      data_emissao: dataEmissao,
      data_assinatura: payload.data_assinatura ?? null,
      template_id: payload.template_id ?? null,
      arquivo_docx: null,
      arquivo_pdf: null,
      hash: null,
      metadata: (payload.metadata ?? {}) as unknown as Db['Tables']['documentos_contrato']['Insert']['metadata'],
      observacoes: payload.observacoes ?? null,
      criado_por: usuarioId ?? null,
    }

    const { data, error } = await sb.from('documentos_contrato').insert(insert).select().single()
    if (error) throw new Error(`Failed to create document: ${error.message}`)

    const doc = data as unknown as DocumentoContrato
    await this.registrarHistorico(doc.id, 'criado', `Documento "${doc.titulo}" criado`, usuarioId)
    return doc
  }

  async criarDocumentosPadrao(contratoId: string, usuarioId?: string | null): Promise<{ criados: number; existentes: number }> {
    const sb = await getSb()
    const { data: c } = await sb.from('v_contratos_completo').select('*').eq('id', contratoId).single()
    const contrato = (c as Record<string, unknown> | null) ?? {}

    const titulos: Record<TipoDocumento, string> = {
      CONTRATO: 'Contrato Principal',
      TERMO_RESPONSABILIDADE: 'Termo de Responsabilidade',
      TERMO_ENCERRAMENTO: 'Termo de Encerramento e Quitação',
      LAUDO_ENTRADA: 'Laudo de Vistoria',
      ADITIVO_PRAZO: 'Aditivo de Prazo',
      ADITIVO_VALOR: 'Aditivo de Valor',
      ADITIVO_REAJUSTE: 'Aditivo de Reajuste',
      ADITIVO_ALTERACAO: 'Aditivo de Alteração Contratual',
      RECIBO_QUITACAO: 'Recibo de Quitação',
      ALTERACAO_CONTA: 'Alteração de Conta',
      ALTERACAO_ENDERECO: 'Alteração de Endereço',
      ALTERACAO_CNPJ_INCORPORACAO: 'Alteração de CNPJ / Incorporação',
      OUTROS: 'Outro Documento',
    }

    const tiposDefault: TipoDocumento[] = ['CONTRATO', 'TERMO_RESPONSABILIDADE', 'TERMO_ENCERRAMENTO', 'LAUDO_ENTRADA']
    const numeroBase = String(contrato.numero ?? '')

    let criados = 0
    let existentes = 0

    for (const tipo of tiposDefault) {
      const { count } = await sb
        .from('documentos_contrato')
        .select('id', { count: 'exact', head: true })
        .eq('contrato_id', contratoId)
        .eq('tipo_documento', tipo)
      if ((count ?? 0) > 0) {
        existentes++
        continue
      }

      await this.criarDocumento(
        contratoId,
        {
          tipo_documento: tipo,
          titulo: titulos[tipo],
          numero: numeroBase || null,
          data_emissao: String(contrato.data_inicio ?? null) || undefined,
          observacoes: `Documento padrão derivado do contrato ${numeroBase || contratoId}.`,
          metadata: null,
        },
        usuarioId
      )
      criados++
    }

    return { criados, existentes }
  }

  async atualizarDocumento(
    id: string,
    payload: Partial<DocumentoPayload & { status?: StatusDocumento; versao?: number; hash?: string | null; arquivo_docx?: string | null; arquivo_pdf?: string | null }>,
    usuarioId?: string | null,
    incrementarVersao = false
  ): Promise<DocumentoContrato> {
    const sb = await getSb()
    const current = await this.buscarDocumento(id)

    const novaVersao = incrementarVersao ? current.versao + 1 : (payload.versao ?? current.versao)
    const mergedMetadata = payload.metadata
      ? { ...(current.metadata as Record<string, unknown>), ...(payload.metadata as Record<string, unknown>) }
      : current.metadata

    const { data, error } = await sb
      .from('documentos_contrato')
      .update({
        titulo: payload.titulo ?? current.titulo,
        numero: payload.numero ?? current.numero,
        versao: novaVersao,
        status: payload.status ?? current.status,
        data_emissao: payload.data_emissao ?? current.data_emissao,
        data_assinatura: payload.data_assinatura ?? current.data_assinatura,
        template_id: payload.template_id ?? current.template_id,
        arquivo_docx: payload.arquivo_docx ?? undefined,
        arquivo_pdf: payload.arquivo_pdf ?? undefined,
        hash: payload.hash ?? undefined,
        metadata: mergedMetadata as unknown as Json,
        observacoes: payload.observacoes ?? current.observacoes,
        atualizado_em: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw new Error(`Failed to update document: ${error.message}`)

    const doc = data as unknown as DocumentoContrato
    const descricao = incrementarVersao
      ? `Versão atualizada para v${doc.versao}`
      : `Documento "${doc.titulo}" atualizado`
    await this.registrarHistorico(id, 'editado', descricao, usuarioId)
    return doc
  }

  async excluirDocumento(id: string, usuarioId?: string | null): Promise<void> {
    const sb = await getSb()
    const doc = await this.buscarDocumento(id)
    if (doc.status === 'ASSINADO') {
      throw new Error('Não é possível excluir um documento já assinado')
    }

    const { error } = await sb
      .from('documentos_contrato')
      .update({ status: 'CANCELADO', atualizado_em: new Date().toISOString() })
      .eq('id', id)

    if (error) throw new Error(`Failed to delete document: ${error.message}`)
    await this.registrarHistorico(id, 'excluido', `Documento "${doc.titulo}" excluído`, usuarioId)
  }

  private templateLocalPath(tipo: TipoDocumento): string {
    const config = TIPOS_DOCUMENTO[tipo]
    return join(process.cwd(), 'public', 'templates', config.templateDefault ?? '')
  }

  private async obterTemplateBuffer(documento: DocumentoContrato): Promise<{
    buffer: Buffer
    fileName: string
    storagePath?: string
    isStorage: boolean
  }> {
    if (documento.template_id) {
      const sb = await getSb()
      const { data: tpl, error } = await sb
        .from('document_templates')
        .select('*')
        .eq('id', documento.template_id)
        .single()
      if (!error && tpl) {
        const template = tpl as unknown as TemplateDocumento
        const buffer = await downloadTemplateFile(template.storage_path)
        return { buffer, fileName: template.file_name, storagePath: template.storage_path, isStorage: true }
      }
    }

    const templateDefault = TIPOS_DOCUMENTO[documento.tipo_documento]?.templateDefault
    if (templateDefault) {
      const localPath = this.templateLocalPath(documento.tipo_documento)
      if (existsSync(localPath)) {
        const buffer = readFileSync(localPath)
        return { buffer, fileName: templateDefault, isStorage: false }
      }
    }

    throw new Error(`Template não encontrado para o tipo ${documento.tipo_documento}`)
  }

  private async resolverVariaveis(contratoId: string): Promise<Record<string, unknown>> {
    const sb = await getSb()
    const { data: cv } = await sb.from('v_contratos_completo').select('*').eq('id', contratoId).single()
    const result: Record<string, unknown> = (cv as Record<string, unknown>) ?? {}

    const { data: contrato } = await sb
      .from('contratos')
      .select('locador_id,imovel_id,empresa_id,tipo_contrato,testemunha1_nome,testemunha1_cpf,testemunha2_nome,testemunha2_cpf')
      .eq('id', contratoId)
      .single()

    if (contrato) {
      const c = contrato as unknown as { locador_id: string; imovel_id: string; empresa_id: string; tipo_contrato: string; testemunha1_nome: string | null; testemunha1_cpf: string | null; testemunha2_nome: string | null; testemunha2_cpf: string | null }
      if (c.locador_id) {
        const { data: locador } = await sb
          .from('locadores')
          .select('nome,cpf_cnpj,endereco,cep,municipio,estado,numero,complemento,email,telefone')
          .eq('id', c.locador_id)
          .single()
        if (locador) {
          const l = locador as unknown as Record<string, unknown>
          result.LOCADOR_NOME = l.nome ?? null
          result.LOCADOR_CPF = l.cpf_cnpj ?? null
          result.LOCADOR_ENDERECO = l.endereco ?? null
          result.LOCADOR_NUMERO = l.numero ?? null
          result.LOCADOR_COMPLEMENTO = l.complemento ?? null
          result.LOCADOR_CEP = l.cep ?? null
          result.LOCADOR_CIDADE = l.municipio ?? null
          result.LOCADOR_UF = l.estado ?? null
          result.LOCADOR_EMAIL = l.email ?? null
          result.LOCADOR_TELEFONE = l.telefone ?? null
          result.locador_email = l.email ?? null
          result.locador_telefone = l.telefone ?? null
          result.locador_endereco = l.endereco ?? null
          result.locador_numero = l.numero ?? null
          result.locador_cep = l.cep ?? null
          result.locador_municipio = l.municipio ?? null
          result.locador_estado = l.estado ?? null
        }
      }
      if (c.imovel_id) {
        const { data: imovel } = await sb
          .from('imoveis')
          .select('endereco,cep,municipio,estado,numero,complemento')
          .eq('id', c.imovel_id)
          .single()
        if (imovel) {
          const i = imovel as unknown as Record<string, unknown>
          result.IMOVEL_ENDERECO = i.endereco ?? null
          result.IMOVEL_NUMERO = i.numero ?? null
          result.IMOVEL_COMPLEMENTO = i.complemento ?? null
          result.IMOVEL_CEP = i.cep ?? null
          result.IMOVEL_CIDADE = i.municipio ?? null
          result.IMOVEL_UF = i.estado ?? null
          result.imovel_endereco = i.endereco ?? null
          result.imovel_numero = i.numero ?? null
          result.imovel_cep = i.cep ?? null
          result.imovel_municipio = i.municipio ?? null
          result.imovel_estado = i.estado ?? null
        }
      }
      if (c.empresa_id) {
        const { data: empresa } = await sb
          .from('empresas')
          .select('nome,cnpj,endereco,cep,municipio,estado,numero')
          .eq('id', c.empresa_id)
          .single()
        if (empresa) {
          const e = empresa as unknown as Record<string, unknown>
          result.LOCATARIA_RAZAO_SOCIAL = e.nome ?? null
          result.LOCATARIA_CNPJ = e.cnpj ?? null
          result.LOCATARIA_ENDERECO = e.endereco ?? null
          result.LOCATARIA_CEP = e.cep ? formatCEP(String(e.cep)) : ''
          result.LOCATARIA_CIDADE = e.municipio ?? null
          result.LOCATARIA_UF = e.estado ?? null
          result.empresa_endereco = e.endereco ?? null
          result.empresa_numero = e.numero ?? null
          result.empresa_cep = e.cep ? formatCEP(String(e.cep)) : ''
          result.empresa_municipio = e.municipio ?? null
          result.empresa_estado = e.estado ?? null
        }
      }

      result.TIPO_CONTRATO = c.tipo_contrato ?? null
      result.TESTEMUNHA1_NOME = c.testemunha1_nome ?? null
      result.TESTEMUNHA1_CPF = c.testemunha1_cpf ?? null
      result.TESTEMUNHA2_NOME = c.testemunha2_nome ?? null
      result.TESTEMUNHA2_CPF = c.testemunha2_cpf ?? null
    }

    const dataInicio = result.data_inicio ? formatDate(String(result.data_inicio)) : ''
    const dataTermino = result.data_termino ? formatDate(String(result.data_termino)) : ''
    result.CONTRATO_DATA_INICIO = dataInicio
    result.CONTRATO_DATA_TERMINO = dataTermino
    result.CONTRATO_PRAZO_MESES = result.periodo_meses ?? 0
    result.CONTRATO_NUMERO = result.numero ?? ''
    result.ALUGUEL_VALOR = result.valor_aluguel ?? ''
    result.ALUGUEL_VALOR_EXTENSO = result.valor_aluguel ?? ''
    result.ALUGUEL_BANCO = result.banco ?? ''
    result.ALUGUEL_AGENCIA = result.agencia ?? ''
    result.ALUGUEL_CONTA = result.numero_conta ?? ''
    result.ALUGUEL_DIA_VENCIMENTO = result.dia_vencimento ?? ''
    result.ALUGUEL_DATA_PRIMEIRO_PAGAMENTO = result.primeiro_pagamento ? formatDate(String(result.primeiro_pagamento)) : ''
    result.CENTRO_CUSTO = result.centro_custo ?? ''
    result.CONTATO_EMAIL = result.locador_email ?? ''
    result.CONTATO_TELEFONE = result.locador_telefone ?? ''
    result.CIDADE_ASSINATURA = result.locador_municipio ?? ''
    result.DATA_ASSINATURA = dataInicio
    result.DATA_ASSINATURA_EXTENSO = dataInicio
    result.CONTRATO_DATA_ASSINATURA_ORIGINAL = dataInicio
    result.IMOVEL_MUNICIPIO = result.imovel_municipio ?? ''
    result.IMOVEL_ESTADO = result.imovel_estado ?? ''
    result.DATA_CONTRATO = dataInicio
    result.DATA_EMISSAO = formatDate(new Date().toISOString().split('T')[0])
    result.TIPO_CONTRATO = result.tipo_contrato ?? ''
    result.CPF_TESTEMUNHA_1 = result.testemunha1_cpf ?? ''
    result.CPF_TESTEMUNHA_2 = result.testemunha2_cpf ?? ''
    result.NOME_TESTEMUNHA_1 = result.testemunha1_nome ?? ''
    result.NOME_TESTEMUNHA_2 = result.testemunha2_nome ?? ''
    result.DATA_INICIO_PERIODO = dataInicio
    result.DATA_FIM_PERIODO = dataTermino
    result.CIDADE_EMISSAO = result.locador_municipio ?? ''

    result.CNPJ_CPF_LOCADOR = result.LOCADOR_CPF ?? ''
    result.CNPJ_LOCATARIO = result.LOCATARIA_CNPJ ?? ''
    result.CEP_IMOVEL = result.IMOVEL_CEP ?? ''
    result.CIDADE_IMOVEL = result.IMOVEL_CIDADE ?? ''
    result.UF_IMOVEL = result.IMOVEL_UF ?? ''
    result.NUMERO_IMOVEL = result.IMOVEL_NUMERO ?? ''
    result.ENDERECO_IMOVEL = result.IMOVEL_ENDERECO ?? ''

    result.CEP_NOVA_EMPRESA = ''
    result.CIDADE_NOVA_EMPRESA = ''
    result.CNPJ_NOVA_EMPRESA = ''
    result.DATA_INCORPORACAO = ''
    result.ENDERECO_NOVA_EMPRESA = ''
    result.NOME_NOVA_EMPRESA = ''
    result.UF_NOVA_EMPRESA = ''

    return result
  }

  private async resolverVariaveisComMetadata(
    contratoId: string,
    metadata: Record<string, unknown> | null | undefined
  ): Promise<Record<string, unknown>> {
    const base = await this.resolverVariaveis(contratoId)
    const merged: Record<string, unknown> = { ...base }
    if (metadata) {
      for (const [key, value] of Object.entries(metadata)) {
        if (value !== null && value !== undefined && value !== '') {
          merged[key] = value
          merged[key.toUpperCase()] = value
        }
      }
    }
    return merged
  }

  private calcularHash(buffer: Buffer): string {
    return createHash('sha256').update(buffer).digest('hex')
  }

  private gerarCaminhoArquivo(
    contratoId: string,
    documentoId: string,
    versao: number,
    fileName: string,
    tipo: 'docx' | 'pdf'
  ): string {
    const safeName = fileName.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9._-]/g, '_')
    return `documentos/${contratoId}/${documentoId}/v${versao}/${tipo}/${safeName}`
  }

  async gerarDocx(documentoId: string, usuarioId?: string | null): Promise<DocumentoGerado> {
    const sb = await getSb()
    const doc = await this.buscarDocumento(documentoId)

    const templateInfo = await this.obterTemplateBuffer(doc)
    const variables = await this.resolverVariaveisComMetadata(doc.contrato_id, doc.metadata)
    const docxBuffer = generateDocx(templateInfo.buffer, variables, [])
    const hash = this.calcularHash(docxBuffer)
    const storagePath = this.gerarCaminhoArquivo(
      doc.contrato_id,
      doc.id,
      doc.versao,
      `documento-${doc.tipo_documento.toLowerCase()}.docx`,
      'docx'
    )

    await uploadDocumentoFile(docxBuffer, storagePath, DOCX_MIMETYPE)

    const { error: updateError } = await sb
      .from('documentos_contrato')
      .update({
        arquivo_docx: storagePath,
        hash,
        status: 'GERADO',
        atualizado_em: new Date().toISOString(),
      })
      .eq('id', doc.id)
    if (updateError) {
      throw new Error(`Failed to update documento after DOCX generation: ${updateError.message}`)
    }

    await this.registrarHistorico(
      doc.id,
      'docx_gerado',
      `Documento DOCX gerado a partir do template`,
      usuarioId
    )

    return {
      buffer: docxBuffer,
      fileName: `${doc.numero ?? doc.tipo_documento}-${doc.versao}.docx`,
      mimeType: DOCX_MIMETYPE,
      storagePath,
    }
  }

  async gerarPdf(documentoId: string, usuarioId?: string | null): Promise<DocumentoGerado> {
    const sb = await getSb()
    const doc = await this.buscarDocumento(documentoId)

    let docxBuffer: Buffer

    if (doc.arquivo_docx) {
      docxBuffer = await downloadDocumentoFile(doc.arquivo_docx)
    } else {
      const templateInfo = await this.obterTemplateBuffer(doc)
      const variables = await this.resolverVariaveisComMetadata(doc.contrato_id, doc.metadata)
      docxBuffer = generateDocx(templateInfo.buffer, variables, [])
      const docxPath = doc.arquivo_docx || this.gerarCaminhoArquivo(
        doc.contrato_id,
        doc.id,
        doc.versao,
        `documento-${doc.tipo_documento.toLowerCase()}.docx`,
        'docx'
      )
      await uploadDocumentoFile(docxBuffer, docxPath, DOCX_MIMETYPE)
    }

    const pdfFileName = (doc.numero ?? doc.tipo_documento).replace(/\s+/g, '-') + '.pdf'
    const { buffer: pdfBuffer } = await convertDocxToPdf(docxBuffer, pdfFileName)
    const pdfStoragePath = this.gerarCaminhoArquivo(
      doc.contrato_id,
      doc.id,
      doc.versao,
      `${(doc.numero ?? doc.tipo_documento).replace(/\s+/g, '-')}.pdf`,
      'pdf'
    )

    await uploadDocumentoFile(pdfBuffer, pdfStoragePath, PDF_MIMETYPE)

    const { error: updatePdfError } = await sb
      .from('documentos_contrato')
      .update({
        arquivo_pdf: pdfStoragePath,
        status: 'CONVERTIDO',
        atualizado_em: new Date().toISOString(),
      })
      .eq('id', doc.id)
    if (updatePdfError) {
      throw new Error(`Failed to update documento after PDF generation: ${updatePdfError.message}`)
    }

    await this.registrarHistorico(doc.id, 'pdf_gerado', `Documento PDF gerado`, usuarioId)

    return {
      buffer: pdfBuffer,
      fileName: pdfFileName,
      mimeType: PDF_MIMETYPE,
      storagePath: pdfStoragePath,
    }
  }

  async downloadArquivo(documentoId: string, tipo: 'docx' | 'pdf'): Promise<DocumentoGerado> {
    const doc = await this.buscarDocumento(documentoId)
    const path = tipo === 'docx' ? doc.arquivo_docx : doc.arquivo_pdf
    if (!path) {
      throw new Error(`Arquivo ${tipo.toUpperCase()} não está disponível. Gere-o primeiro.`)
    }
    const buffer = await downloadDocumentoFile(path)
    const fileName = `${(doc.numero ?? doc.tipo_documento).replace(/\s+/g, '-')}.${tipo}`
    const mimeType = tipo === 'docx' ? DOCX_MIMETYPE : PDF_MIMETYPE
    return { buffer, fileName, mimeType, storagePath: path }
  }

  async uploadArquivoDocx(documentoId: string, buffer: Buffer, usuarioId?: string | null): Promise<DocumentoContrato> {
    const sb = await getSb()
    const doc = await this.buscarDocumento(documentoId)
    const storagePath = this.gerarCaminhoArquivo(
      doc.contrato_id,
      doc.id,
      doc.versao,
      `documento-${doc.tipo_documento.toLowerCase()}.docx`,
      'docx'
    )
    await uploadDocumentoFile(buffer, storagePath, DOCX_MIMETYPE)
    const { data, error } = await sb
      .from('documentos_contrato')
      .update({
        arquivo_docx: storagePath,
        hash: this.calcularHash(buffer),
        status: 'GERADO',
        atualizado_em: new Date().toISOString(),
      })
      .eq('id', doc.id)
      .select()
      .single()
    if (error) throw new Error(`Failed to upload DOCX: ${error.message}`)
    await this.registrarHistorico(doc.id, 'docx_gerado', `Arquivo DOCX enviado manualmente`, usuarioId)
    return data as unknown as DocumentoContrato
  }

  async anexarDocumento(
    documentoId: string,
    buffer: Buffer,
    fileName: string,
    mimeType: string,
    usuarioId?: string | null,
  ): Promise<DocumentoContrato> {
    const sb = await getSb()
    const doc = await this.buscarDocumento(documentoId)
    const isPdf = mimeType.includes('pdf')
    const ext = isPdf ? 'pdf' : 'docx'
    const storagePath = this.gerarCaminhoArquivo(
      doc.contrato_id,
      doc.id,
      doc.versao,
      `anexo-${doc.tipo_documento.toLowerCase()}-${fileName}`,
      ext,
    )
    await uploadDocumentoFile(buffer, storagePath, mimeType)

    const common = {
      hash: this.calcularHash(buffer),
      status: 'GERADO' as StatusDocumento,
      atualizado_em: new Date().toISOString(),
    }
    const { data, error } = isPdf
      ? await sb
          .from('documentos_contrato')
          .update({ ...common, arquivo_pdf: storagePath })
          .eq('id', documentoId)
          .select()
          .single()
      : await sb
          .from('documentos_contrato')
          .update({ ...common, arquivo_docx: storagePath })
          .eq('id', documentoId)
          .select()
          .single()
    if (error) throw new Error(`Failed to attach file: ${error.message}`)
    await this.registrarHistorico(documentoId, 'editado', `Documento anexado: ${fileName}`, usuarioId)
    return data as unknown as DocumentoContrato
  }

  async registrarHistorico(
    documentoId: string,
    evento: EventoDocumento,
    descricao: string,
    usuarioId?: string | null
  ): Promise<HistoricoDocumento> {
    const sb = await getSb()
    const { data, error } = await sb
      .from('historico_documentos')
      .insert({
        documento_id: documentoId,
        evento,
        descricao,
        usuario_id: usuarioId ?? null,
      })
      .select()
      .single()
    if (error) throw new Error(`Failed to register history: ${error.message}`)
    return data as unknown as HistoricoDocumento
  }

  async listarHistorico(documentoId: string): Promise<HistoricoDocumento[]> {
    const sb = await getSb()
    const { data, error } = await sb
      .from('historico_documentos')
      .select('*')
      .eq('documento_id', documentoId)
      .order('created_at', { ascending: true })
    if (error) throw new Error(`Failed to fetch history: ${error.message}`)
    return (data ?? []) as unknown as HistoricoDocumento[]
  }

  async getSignedUrl(path: string, expiresInSec = 3600): Promise<string> {
    return getDocumentoSignedUrl(path, expiresInSec)
  }
}

export const documentoService = DocumentoService.getInstance()
