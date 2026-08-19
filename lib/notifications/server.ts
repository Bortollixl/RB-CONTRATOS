import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/types/database.types'
import type { NotificationType, NotificationPriority } from './constants'
import { NOTIFICATION_CONFIG } from './constants'

type NotificacaoRow = Database['public']['Tables']['notificacoes']['Row']
type NotificacaoInsert = Database['public']['Tables']['notificacoes']['Insert']

export async function createNotificationServer(params: {
  userId: string
  tipo: NotificationType
  titulo?: string
  mensagem?: string
  link?: string
  prioridade?: NotificationPriority
  dados?: Record<string, any>
}) {
  const sb = await createClient()
  const cfg = NOTIFICATION_CONFIG[params.tipo]
  const titulo = params.titulo || cfg.title(params.dados)
  const mensagem = params.mensagem || cfg.message(params.dados)

  const insertData: NotificacaoInsert = {
    user_id: params.userId,
    tipo: params.tipo,
    titulo,
    mensagem,
    link: params.link || null,
    prioridade: params.prioridade || 'media',
    dados: params.dados || {},
  }

  const { data, error } = await sb
    .from('notificacoes')
    .insert(insertData as any)
    .select()
    .single() as { data: NotificacaoRow | null; error: any }

  if (error) {
    console.error('[NotificationService] Erro ao criar notificação:', error)
    return null
  }

  return data
}

export async function createNotificationForUsersServer(params: {
  userIds: string[]
  tipo: NotificationType
  titulo?: string
  mensagem?: string
  link?: string
  prioridade?: NotificationPriority
  dados?: Record<string, any>
}) {
  const results = await Promise.all(
    params.userIds.map((userId) =>
      createNotificationServer({ ...params, userId })
    )
  )
  return results.filter((n): n is NonNullable<typeof n> => n !== null)
}
