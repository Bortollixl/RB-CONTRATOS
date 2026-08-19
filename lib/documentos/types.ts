import type { Database } from '@/types/database.types'

export type TipoDocumento = Database['public']['Enums']['tipo_documento_enum']
export type StatusDocumento = Database['public']['Enums']['status_documento_enum']
export type EventoDocumento = Database['public']['Enums']['evento_documento_enum']

export interface DocumentoContrato {
  id: string
  contrato_id: string
  tipo_documento: TipoDocumento
  titulo: string
  numero: string | null
  versao: number
  status: StatusDocumento
  data_emissao: string | null
  data_assinatura: string | null
  template_id: string | null
  arquivo_docx: string | null
  arquivo_pdf: string | null
  hash: string | null
  metadata: Record<string, unknown> | null
  observacoes: string | null
  criado_por: string | null
  criado_em: string | null
  atualizado_em: string | null
}

export type DocumentoContratoRow = DocumentoContrato

export interface HistoricoDocumento {
  id: string
  documento_id: string
  evento: EventoDocumento
  descricao: string | null
  usuario_id: string | null
  created_at: string | null
}

export interface TemplateDocumento {
  id: string
  name: string
  file_name: string
  original_name: string | null
  storage_path: string
  mime_type: string
  size_bytes: number
  tipo_documento: TipoDocumento | null
  ativo: boolean | null
  created_at: string | null
}

export interface DocumentoPayload {
  tipo_documento: TipoDocumento
  titulo: string
  numero?: string | null
  data_emissao?: string | null
  data_assinatura?: string | null
  template_id?: string | null
  observacoes?: string | null
  metadata?: Record<string, unknown> | null
}

export interface DocumentoGerado {
  buffer: Buffer
  fileName: string
  mimeType: string
  storagePath: string
}
