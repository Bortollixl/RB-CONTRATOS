import type { TipoDocumento, StatusDocumento, EventoDocumento } from './types'

export interface TipoDocumentoConfig {
  tipo: TipoDocumento
  label: string
  icone: string
  templateDefault: string | null
  descricao: string
  permiteExclusaoDefault: boolean
}

export const TIPOS_DOCUMENTO: Record<TipoDocumento, TipoDocumentoConfig> = {
  CONTRATO: {
    tipo: 'CONTRATO',
    label: 'Contrato Principal',
    icone: '📄',
    templateDefault: 'MODELO DO CONTRATO.docx',
    descricao: 'Documento principal de locação entre as partes.',
    permiteExclusaoDefault: false,
  },
  TERMO_RESPONSABILIDADE: {
    tipo: 'TERMO_RESPONSABILIDADE',
    label: 'Termo de Responsabilidade',
    icone: '📃',
    templateDefault: 'MODELO TERMO DE RESPONSABILIDADE.docx',
    descricao: 'Termo de responsabilidade para imóveis sem matrícula.',
    permiteExclusaoDefault: true,
  },
  TERMO_ENCERRAMENTO: {
    tipo: 'TERMO_ENCERRAMENTO',
    label: 'Termo de Encerramento e Quitação',
    icone: '📝',
    templateDefault: 'MODELO TERMO DE ENCERRAMENTO E QUITACAO.docx',
    descricao: 'Termo de encerramento e quitação do contrato.',
    permiteExclusaoDefault: true,
  },
  LAUDO_ENTRADA: {
    tipo: 'LAUDO_ENTRADA',
    label: 'Laudo de Vistoria',
    icone: '🔍',
    templateDefault: 'MODELO LAUDO VISTORIA.docx',
    descricao: 'Laudo de vistoria do imóvel.',
    permiteExclusaoDefault: true,
  },
  ADITIVO_PRAZO: {
    tipo: 'ADITIVO_PRAZO',
    label: 'Aditivo de Prazo',
    icone: '✏️',
    templateDefault: 'MODELO ADITIVO.docx',
    descricao: 'Aditivo para alteração do prazo de vigência.',
    permiteExclusaoDefault: true,
  },
  ADITIVO_VALOR: {
    tipo: 'ADITIVO_VALOR',
    label: 'Aditivo de Valor',
    icone: '💰',
    templateDefault: 'MODELO ADITIVO.docx',
    descricao: 'Aditivo para alteração do valor do aluguel.',
    permiteExclusaoDefault: true,
  },
  ADITIVO_REAJUSTE: {
    tipo: 'ADITIVO_REAJUSTE',
    label: 'Aditivo de Reajuste',
    icone: '📈',
    templateDefault: 'MODELO ADITIVO.docx',
    descricao: 'Aditivo para reajuste do valor do aluguel.',
    permiteExclusaoDefault: true,
  },
  ADITIVO_ALTERACAO: {
    tipo: 'ADITIVO_ALTERACAO',
    label: 'Aditivo de Alteração Contratual',
    icone: '🔧',
    templateDefault: 'MODELO ADITIVO.docx',
    descricao: 'Aditivo para alterações contratuais diversas.',
    permiteExclusaoDefault: true,
  },
  RECIBO_QUITACAO: {
    tipo: 'RECIBO_QUITACAO',
    label: 'Recibo de Quitação',
    icone: '✅',
    templateDefault: 'RECIBO DE QUITAÇÃO.docx',
    descricao: 'Recibo de quitação de pagamento extra.',
    permiteExclusaoDefault: true,
  },
  ALTERACAO_CONTA: {
    tipo: 'ALTERACAO_CONTA',
    label: 'Alteração de Conta',
    icone: '🏦',
    templateDefault: 'ALTERAÇÃO DE CONTA.docx',
    descricao: 'Alteração de dados bancários do locador.',
    permiteExclusaoDefault: true,
  },
  ALTERACAO_ENDERECO: {
    tipo: 'ALTERACAO_ENDERECO',
    label: 'Alteração de Endereço',
    icone: '📍',
    templateDefault: 'ALTERAÇÃO DE ENDEREÇO.docx',
    descricao: 'Alteração do endereço do imóvel locado.',
    permiteExclusaoDefault: true,
  },
  ALTERACAO_CNPJ_INCORPORACAO: {
    tipo: 'ALTERACAO_CNPJ_INCORPORACAO',
    label: 'Alteração de CNPJ / Incorporação',
    icone: '🏢',
    templateDefault: 'ALTERAÇÃO DE CPNJ.docx',
    descricao: 'Alteração de CNPJ por incorporação.',
    permiteExclusaoDefault: true,
  },
  OUTROS: {
    tipo: 'OUTROS',
    label: 'Outro Documento',
    icone: '📎',
    templateDefault: null,
    descricao: 'Documento personalizado vinculado ao contrato.',
    permiteExclusaoDefault: true,
  },
}

export const STATUS_DOCUMENTO: Record<StatusDocumento, { label: string; cls: string; icone: string }> = {
  RASCUNHO: { label: 'Rascunho', cls: 'bg-gray-100 text-gray-700', icone: '📝' },
  GERADO: { label: 'DOCX Gerado', cls: 'bg-blue-100 text-blue-700', icone: '📄' },
  CONVERTIDO: { label: 'PDF Gerado', cls: 'bg-indigo-100 text-indigo-700', icone: '📄' },
  PENDENTE_ASSINATURA: { label: 'Aguardando Assinatura', cls: 'bg-yellow-100 text-yellow-700', icone: '✉️' },
  ASSINADO: { label: 'Assinado', cls: 'bg-green-100 text-green-700', icone: '✅' },
  CANCELADO: { label: 'Cancelado', cls: 'bg-red-100 text-red-700', icone: '🚫' },
  REVISAO: { label: 'Em Revisão', cls: 'bg-purple-100 text-purple-700', icone: '🔄' },
}

export const EVENTOS_HISTORICO: EventoDocumento[] = [
  'criado',
  'docx_gerado',
  'pdf_gerado',
  'enviado_assinatura',
  'assinado',
  'versao_atualizada',
  'editado',
  'excluido',
  'cancelado',
  'reenviado',
]

export const EVENTO_LABELS: Record<EventoDocumento, string> = {
  criado: 'Documento criado',
  docx_gerado: 'DOCX gerado',
  pdf_gerado: 'PDF gerado',
  enviado_assinatura: 'Enviado para assinatura',
  assinado: 'Assinado',
  versao_atualizada: 'Versão atualizada',
  editado: 'Editado',
  excluido: 'Excluído',
  cancelado: 'Cancelado',
  reenviado: 'Reenviado para assinatura',
}

export const TIPOS_ADITIVO: TipoDocumento[] = ['ADITIVO_PRAZO', 'ADITIVO_VALOR', 'ADITIVO_REAJUSTE', 'ADITIVO_ALTERACAO', 'RECIBO_QUITACAO', 'ALTERACAO_CONTA', 'ALTERACAO_ENDERECO', 'ALTERACAO_CNPJ_INCORPORACAO']

export function isAditivo(tipo: TipoDocumento): boolean {
  return TIPOS_ADITIVO.includes(tipo)
}

export function getNumeroAditivoLabel(numero: string | null | undefined): string {
  if (!numero) return ''
  return numero
}
