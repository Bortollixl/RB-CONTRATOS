export interface TemplateVariable {
  name: string
  type: 'simple' | 'loop' | 'conditional'
  path: string[]
  description?: string
}

export interface FieldMapping {
  templateVariable: string
  dataSource: string
  fieldPath: string
  label: string
  required: boolean
  defaultValue?: string
}

export interface TemplateMetadata {
  id: string
  name: string
  fileName: string
  originalName: string
  mimeType: string
  size: number
  createdAt: string
  updatedAt: string
  createdBy: string
  contractId?: string
  isActive: boolean
}

export interface TemplateRecord {
  id: string
  name: string
  file_name: string
  original_name: string
  mime_type: string
  size_bytes: number
  created_at: string
  updated_at: string
  created_by: string
  contract_id: string | null
  is_active: boolean
  storage_path: string
}

export interface MappingRecord {
  id: string
  template_id: string
  template_variable: string
  data_source: string
  field_path: string
  label: string
  required: boolean
  default_value: string | null
  created_at: string
  updated_at: string
}

export interface GenerateRequest {
  templateId: string
  contractId: string
  fieldMappings: FieldMapping[]
  outputFormat?: 'docx' | 'pdf'
}

export interface GenerateResult {
  success: boolean
  fileBuffer?: Buffer
  fileName: string
  mimeType: string
  previewHtml?: string
  error?: string
}

export interface PreviewResult {
  html: string
  docxBuffer: Buffer
  fileName: string
}

export interface VariableExtractionResult {
  variables: TemplateVariable[]
  duplicates: string[]
  invalid: string[]
}

export interface TemplateListResult {
  templates: TemplateRecord[]
  total: number
  page: number
  pageSize: number
}

export interface DocumentTemplateServiceConfig {
  storageBucket: string
  tempDir: string
  libreofficePath?: string
  maxFileSize: number
  allowedMimeTypes: string[]
}

export const DEFAULT_TEMPLATE_CONFIG: DocumentTemplateServiceConfig = {
  storageBucket: 'templates',
  tempDir: '/tmp/rb-contratos-templates',
  libreofficePath: '/usr/bin/libreoffice',
  maxFileSize: 50 * 1024 * 1024,
  allowedMimeTypes: [
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/octet-stream',
  ],
}