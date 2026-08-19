import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/types/database.types'
import type { Notification, NotificationType, NotificationPriority } from './constants'
import { NOTIFICATION_CONFIG } from './constants'

type NotificacaoRow = Database['public']['Tables']['notificacoes']['Row']
type NotificacaoInsert = Database['public']['Tables']['notificacoes']['Insert']

export class NotificationService {
  static async create(params: {
    userId: string
    tipo: NotificationType
    titulo?: string
    mensagem?: string
    link?: string
    prioridade?: NotificationPriority
    dados?: Record<string, any>
    actor?: { nome: string; email?: string }
  }) {
    const cfg = NOTIFICATION_CONFIG[params.tipo]
    const titulo = params.titulo || cfg.title(params.dados)
    const mensagem = params.mensagem || cfg.message(params.dados)

    const sb = await createClient()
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

    if (error || !data) {
      console.error('[NotificationService] Erro ao criar notificação:', error)
      return null
    }

    const notification: Notification = {
      ...data,
      actor: params.actor,
    }

    this.triggerPush({
      userId: params.userId,
      titulo,
      mensagem,
      tipo: params.tipo,
      link: params.link,
    })

    return notification
  }

  static async createForUsers(params: {
    userIds: string[]
    tipo: NotificationType
    titulo?: string
    mensagem?: string
    link?: string
    prioridade?: NotificationPriority
    dados?: Record<string, any>
    actor?: { nome: string; email?: string }
  }) {
    const results = await Promise.all(
      params.userIds.map((userId) =>
        this.create({ ...params, userId })
      )
    )
    return results.filter((n): n is Notification => n !== null)
  }

  static async markAsRead(id: string) {
    const sb = await createClient()
    const { error } = await (sb.from('notificacoes') as any)
      .update({ lida: true, lida_em: new Date().toISOString() })
      .eq('id', id)

    if (error) console.error('[NotificationService] Erro ao marcar como lida:', error)
    return !error
  }

  static async markAllAsRead(userId: string) {
    const sb = await createClient()
    const { error } = await (sb.from('notificacoes') as any)
      .update({ lida: true, lida_em: new Date().toISOString() })
      .eq('user_id', userId)
      .eq('lida', false)

    if (error) console.error('[NotificationService] Erro ao marcar todas como lidas:', error)
    return !error
  }

  static async delete(id: string) {
    const sb = await createClient()
    const { error } = await sb.from('notificacoes').delete().eq('id', id)

    if (error) console.error('[NotificationService] Erro ao deletar:', error)
    return !error
  }

  static async deleteAll(userId: string) {
    const sb = await createClient()
    const { error } = await sb.from('notificacoes').delete().eq('user_id', userId)

    if (error) console.error('[NotificationService] Erro ao deletar todas:', error)
    return !error
  }

  static async getUnreadCount(userId: string) {
    const sb = await createClient()
    const { count, error } = await sb
      .from('notificacoes')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('lida', false)

    if (error) {
      console.error('[NotificationService] Erro ao contar não lidas:', error)
      return 0
    }
    return count || 0
  }

  private static async triggerPush(params: {
    userId: string
    titulo: string
    mensagem: string
    tipo: NotificationType
    link?: string
  }) {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

      await fetch(`${baseUrl}/api/notificacoes/push`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: params.userId,
          titulo: params.titulo,
          mensagem: params.mensagem,
          tipo: params.tipo,
          link: params.link,
          url: params.link ? `${baseUrl}${params.link}` : `${baseUrl}/dashboard`,
        }),
      })
    } catch (error) {
      console.error('[NotificationService] Erro ao enviar push:', error)
    }
  }
}
