import {
  FileText,
  Send,
  CheckCircle,
  XCircle,
  Clock,
  FileCheck,
  Paperclip,
  FileX,
  FileCheck2,
  AlertTriangle,
  Ban,
  MessageSquare,
  Info,
} from 'lucide-react'
import type { Database } from '@/types/database.types'

export type NotificationType = Database['public']['Enums']['tipo_notificacao_enum']
export type NotificationPriority = Database['public']['Enums']['prioridade_notificacao_enum']

export type Notification = Database['public']['Tables']['notificacoes']['Row'] & {
  actor?: {
    nome: string
    email?: string
  }
}

export interface NotificationGroup {
  label: string
  date: Date
  notifications: Notification[]
}

export const NOTIFICATION_CONFIG: Record<NotificationType, {
  icon: any
  title: (data?: Record<string, any>) => string
  message: (data?: Record<string, any>) => string
  color: string
  bg: string
}> = {
  novo_contrato: {
    icon: FileText,
    title: () => 'Novo Contrato',
    message: (data) => `Contrato ${data?.numero || ''} criado com sucesso.`,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
  },
  enviado_conferencia: {
    icon: Send,
    title: () => 'Contrato Enviado para Conferência',
    message: (data) => `Contrato ${data?.numero || ''} aguarda sua conferência.`,
    color: 'text-orange-600',
    bg: 'bg-orange-50',
  },
  contrato_aprovado: {
    icon: CheckCircle,
    title: () => 'Contrato Aprovado',
    message: (data) => `Contrato ${data?.numero || ''} foi aprovado.`,
    color: 'text-green-600',
    bg: 'bg-green-50',
  },
  contrato_reprovado: {
    icon: XCircle,
    title: () => 'Contrato Reprovado',
    message: (data) => `Contrato ${data?.numero || ''} foi reprovado.`,
    color: 'text-red-600',
    bg: 'bg-red-50',
  },
  aguardando_assinatura: {
    icon: Clock,
    title: () => 'Aguardando Assinatura',
    message: (data) => `Contrato ${data?.numero || ''} aguarda assinatura.`,
    color: 'text-yellow-600',
    bg: 'bg-yellow-50',
  },
  contrato_finalizado: {
    icon: FileCheck,
    title: () => 'Contrato Finalizado',
    message: (data) => `Contrato ${data?.numero || ''} foi finalizado.`,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
  },
  novo_documento: {
    icon: Paperclip,
    title: () => 'Novo Documento Anexado',
    message: (data) => `Documento "${data?.titulo || ''}" foi anexado ao contrato ${data?.contrato_numero || ''}.`,
    color: 'text-indigo-600',
    bg: 'bg-indigo-50',
  },
  documento_recusado: {
    icon: FileX,
    title: () => 'Documento Recusado',
    message: (data) => `Documento "${data?.titulo || ''}" foi recusado.`,
    color: 'text-red-600',
    bg: 'bg-red-50',
  },
  documento_aprovado: {
    icon: FileCheck2,
    title: () => 'Documento Aprovado',
    message: (data) => `Documento "${data?.titulo || ''}" foi aprovado.`,
    color: 'text-green-600',
    bg: 'bg-green-50',
  },
  vencimento_proximo: {
    icon: AlertTriangle,
    title: () => 'Vencimento Próximo',
    message: (data) => `Contrato ${data?.numero || ''} vence em ${data?.dias || '?'} dias.`,
    color: 'text-orange-600',
    bg: 'bg-orange-50',
  },
  contrato_expirado: {
    icon: Ban,
    title: () => 'Contrato Expirado',
    message: (data) => `Contrato ${data?.numero || ''} expirou.`,
    color: 'text-red-600',
    bg: 'bg-red-50',
  },
  comentario_adicionado: {
    icon: MessageSquare,
    title: () => 'Novo Comentário',
    message: (data) => `${data?.autor || 'Alguém'} comentou no contrato ${data?.contrato_numero || ''}.`,
    color: 'text-gray-600',
    bg: 'bg-gray-50',
  },
  sistema: {
    icon: Info,
    title: () => 'Notificação do Sistema',
    message: (data) => data?.mensagem || 'Você tem uma nova notificação do sistema.',
    color: 'text-slate-600',
    bg: 'bg-slate-50',
  },
}

export const PRIORITY_CONFIG: Record<NotificationPriority, {
  label: string
  color: string
  bg: string
  dot: string
}> = {
  baixa: {
    label: 'Baixa',
    color: 'text-gray-500',
    bg: 'bg-gray-100',
    dot: 'bg-gray-400',
  },
  media: {
    label: 'Média',
    color: 'text-blue-600',
    bg: 'bg-blue-100',
    dot: 'bg-blue-500',
  },
  alta: {
    label: 'Alta',
    color: 'text-red-600',
    bg: 'bg-red-100',
    dot: 'bg-red-500',
  },
}
