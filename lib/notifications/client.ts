import type { Notification, NotificationType, NotificationPriority } from './constants'
import { NOTIFICATION_CONFIG } from './constants'

export async function createNotificationClient(params: {
  tipo: NotificationType
  titulo?: string
  mensagem?: string
  link?: string
  prioridade?: NotificationPriority
  dados?: Record<string, any>
}): Promise<Notification | null> {
  try {
    const res = await fetch('/api/notificacoes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    })

    if (!res.ok) {
      console.error('[createNotificationClient] Erro:', await res.text())
      return null
    }

    const json = await res.json()
    return json.notificacao
  } catch (error) {
    console.error('[createNotificationClient] Erro:', error)
    return null
  }
}

export async function markAsReadClient(id: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/notificacoes/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lida: true }),
    })
    return res.ok
  } catch {
    return false
  }
}

export async function deleteNotificationClient(id: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/notificacoes/${id}`, {
      method: 'DELETE',
    })
    return res.ok
  } catch {
    return false
  }
}

export async function markAllAsReadClient(): Promise<boolean> {
  try {
    const res = await fetch('/api/notificacoes/read-all', {
      method: 'POST',
    })
    return res.ok
  } catch {
    return false
  }
}

export async function getUnreadCountClient(): Promise<number> {
  try {
    const res = await fetch('/api/notificacoes?unread=true&limit=1')
    if (!res.ok) return 0
    const json = await res.json()
    return json.total || 0
  } catch {
    return 0
  }
}
