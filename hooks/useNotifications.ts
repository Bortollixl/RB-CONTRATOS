'use client'
import { useEffect, useState, useCallback, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Database } from '@/types/database.types'
import type { Notification, NotificationGroup } from '@/lib/notifications/constants'
import { NOTIFICATION_CONFIG } from '@/lib/notifications/constants'

type Notificacao = Database['public']['Tables']['notificacoes']['Row']

const PAGE_SIZE = 20

function groupByDate(notifications: Notification[]): NotificationGroup[] {
  const groups: Record<string, Notification[]> = {}
  const now = new Date()

  notifications.forEach((n) => {
    const date = new Date(n.criado_em)
    const diffMs = now.getTime() - date.getTime()
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    let label: string
    if (diffDays === 0) label = 'Hoje'
    else if (diffDays === 1) label = 'Ontem'
    else if (diffDays < 7) label = `Há ${diffDays} dias`
    else label = date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })

    if (!groups[label]) groups[label] = []
    groups[label].push(n)
  })

  return Object.entries(groups)
    .map(([label, notifications]) => ({
      label,
      date: new Date(notifications[0].criado_em),
      notifications: notifications.sort((a, b) =>
        new Date(b.criado_em).getTime() - new Date(a.criado_em).getTime()
      ),
    }))
    .sort((a, b) => b.date.getTime() - a.date.getTime())
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [hasMore, setHasMore] = useState(true)
  const [unreadCount, setUnreadCount] = useState(0)
  const channelRef = useRef<ReturnType<ReturnType<typeof createClient>['channel']> | null>(null)

  const fetchNotifications = useCallback(async (page = 0) => {
    const sb = createClient()
    const from = page * PAGE_SIZE
    const to = from + PAGE_SIZE - 1

    const { data, error } = await sb
      .from('notificacoes')
      .select('*')
      .order('criado_em', { ascending: false })
      .range(from, to)

    if (error) {
      const msg = (error as any)?.message || ''
      const code = (error as any)?.code || ''
      if (code === '42P01' || msg.includes('notificacoes')) {
        console.warn('[useNotifications] Tabela notificacoes ainda não existe no banco.')
        setLoading(false)
        return
      }
      console.error('[useNotifications] Erro ao buscar:', error)
      return
    }

    const items = (data || []) as Notificacao[]
    const enriched = items.map((n) => ({
      ...n,
      ...NOTIFICATION_CONFIG[n.tipo as keyof typeof NOTIFICATION_CONFIG],
    })) as Notification[]

    if (page === 0) {
      setNotifications(enriched)
    } else {
      setNotifications((prev) => [...prev, ...enriched])
    }

    setHasMore(items.length === PAGE_SIZE)
    setLoading(false)
  }, [])

  const fetchUnreadCount = useCallback(async () => {
    const sb = createClient()
    const { count, error } = await sb
      .from('notificacoes')
      .select('*', { count: 'exact', head: true })
      .eq('lida', false)

    if (error) {
      const msg = (error as any)?.message || ''
      const code = (error as any)?.code || ''
      if (code === '42P01' || msg.includes('notificacoes')) {
        console.warn('[useNotifications] Tabela notificacoes ainda não existe no banco.')
        setLoading(false)
        return
      }
      console.error('[useNotifications] Erro ao contar:', error)
      return
    }
    setUnreadCount(count || 0)
  }, [])

    useEffect(() => {
    let cancelled = false

    async function init() {
      const sb = createClient()
      const { data: { user } } = await sb.auth.getUser()
      if (!user || cancelled) {
        setLoading(false)
        return
      }

      await fetchNotifications(0)
      await fetchUnreadCount()

      const channelName = `notificacoes-realtime-${Date.now()}-${Math.random().toString(36).slice(2)}`
      const channel = sb
        .channel(channelName)
        .on('postgres_changes', {
          event: 'INSERT',
          schema: 'public',
          table: 'notificacoes',
        }, (payload) => {
          const newNotif = payload.new as Notificacao
          const enriched = {
            ...newNotif,
            ...NOTIFICATION_CONFIG[newNotif.tipo as keyof typeof NOTIFICATION_CONFIG],
          } as Notification
          setNotifications((prev) => [enriched, ...prev])
          setUnreadCount((prev) => prev + 1)
        })
        .on('postgres_changes', {
          event: 'UPDATE',
          schema: 'public',
          table: 'notificacoes',
        }, (payload) => {
          const updated = payload.new as Notificacao
          setNotifications((prev) =>
            prev.map((n) => (n.id === updated.id ? { ...n, ...updated } : n))
          )
          if (updated.lida) {
            setUnreadCount((prev) => Math.max(0, prev - 1))
          }
        })
        .on('postgres_changes', {
          event: 'DELETE',
          schema: 'public',
          table: 'notificacoes',
        }, (payload) => {
          const oldId = payload.old.id
          setNotifications((prev) => prev.filter((n) => n.id !== oldId))
        })
        .subscribe()

      channelRef.current = channel
    }

    init()

    return () => {
      cancelled = true
      if (channelRef.current) {
        createClient().removeChannel(channelRef.current)
        channelRef.current = null
      }
    }
  }, [fetchNotifications, fetchUnreadCount])

  const markAsRead = useCallback(async (id: string) => {
    const sb = createClient()
    const { error } = await (sb.from('notificacoes') as any)
      .update({ lida: true, lida_em: new Date().toISOString() })
      .eq('id', id)
      .eq('lida', false)

    if (error) {
      console.error('[useNotifications] Erro ao marcar como lida:', error)
      return false
    }

    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, lida: true, lida_em: new Date().toISOString() } : n))
    )
    setUnreadCount((prev) => Math.max(0, prev - 1))
    return true
  }, [])

  const markAllAsRead = useCallback(async () => {
    const sb = createClient()
    const { error } = await (sb.from('notificacoes') as any)
      .update({ lida: true, lida_em: new Date().toISOString() })
      .eq('lida', false)

    if (error) {
      console.error('[useNotifications] Erro ao marcar todas:', error)
      return false
    }

    setNotifications((prev) =>
      prev.map((n) => ({ ...n, lida: true, lida_em: new Date().toISOString() }))
    )
    setUnreadCount(0)
    return true
  }, [])

  const deleteNotification = useCallback(async (id: string) => {
    const sb = createClient()
    const { error } = await sb.from('notificacoes').delete().eq('id', id)

    if (error) {
      console.error('[useNotifications] Erro ao deletar:', error)
      return false
    }

    setNotifications((prev) => prev.filter((n) => n.id !== id))
    return true
  }, [])

  const loadMore = useCallback(async () => {
    if (!hasMore || loading) return
    await fetchNotifications(Math.floor(notifications.length / PAGE_SIZE) + 1)
  }, [hasMore, loading, notifications.length, fetchNotifications])

  const refetch = useCallback(async () => {
    setLoading(true)
    await fetchNotifications(0)
    await fetchUnreadCount()
  }, [fetchNotifications, fetchUnreadCount])

  const groups = groupByDate(notifications)

  return {
    notifications,
    groups,
    loading,
    hasMore,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    loadMore,
    refetch,
  }
}
