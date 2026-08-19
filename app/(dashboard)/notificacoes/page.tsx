'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Bell, Inbox, ChevronRight } from 'lucide-react'
import { useNotifications } from '@/hooks/useNotifications'
import { NotificationItem } from '@/components/notifications/NotificationItem'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import type { Notification } from '@/lib/notifications/constants'

export default function NotificacoesPage() {
  const {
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
  } = useNotifications()

  const [filter, setFilter] = useState<'all' | 'unread'>('all')

  const filteredGroups = filter === 'unread'
    ? groups.map(g => ({
        ...g,
        notifications: g.notifications.filter((n: Notification) => !n.lida)
      })).filter(g => g.notifications.length > 0)
    : groups

  const handleMarkAsRead = async (id: string) => {
    await markAsRead(id)
  }

  const handleDelete = async (id: string) => {
    await deleteNotification(id)
  }

  return (
    <div className="p-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-4xl text-gray-900">Notificações</h1>
          <p className="text-sm text-gray-400 mt-1">
            {unreadCount > 0
              ? `Você tem ${unreadCount} notificação${unreadCount !== 1 ? 'ões' : ''} não lida${unreadCount !== 1 ? 's' : ''}`
              : 'Todas as notificações foram lidas'}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl p-1">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filter === 'all'
                  ? 'bg-verde text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Todas
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filter === 'unread'
                  ? 'bg-verde text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Não lidas
            </button>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="inline-flex items-center gap-2 bg-verde text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-verde-medio transition shadow-sm"
            >
              <Bell size={16} />
              Marcar todas como lidas
            </button>
          )}
          <img src="/images/logogrupo.png" alt="Grupo RB" className="h-[35px] w-auto object-contain" />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading && notifications.length === 0 ? (
          <div className="p-10">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-start gap-3 px-4 py-3">
                <div className="w-10 h-10 rounded-xl bg-gray-100 animate-pulse" />
                <div className="flex-1">
                  <div className="w-3/4 h-4 bg-gray-100 rounded animate-pulse mb-2" />
                  <div className="w-1/2 h-3 bg-gray-100 rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredGroups.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-4">
            <div className="w-20 h-20 rounded-2xl bg-verde-suave flex items-center justify-center text-verde mb-4">
              <Inbox size={36} />
            </div>
            <p className="text-base font-semibold text-gray-900 mb-1">
              {filter === 'unread' ? 'Nenhuma notificação não lida' : 'Nenhuma notificação'}
            </p>
            <p className="text-sm text-gray-500 text-center">
              {filter === 'unread'
                ? 'Todas as suas notificações foram lidas.'
                : 'Você não tem notificações no momento.'}
            </p>
            {filter === 'unread' && (
              <button
                onClick={() => setFilter('all')}
                className="mt-4 text-sm font-semibold text-verde hover:text-verde-medio transition-colors"
              >
                Ver todas as notificações
              </button>
            )}
          </div>
        ) : (
          <div>
            {filteredGroups.map((group) => (
              <div key={group.label}>
                <div className="px-6 py-3 bg-gray-50/80 border-b border-gray-100">
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">{group.label}</p>
                </div>
                {group.notifications.map((notification: Notification) => (
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                    onClick={(n: Notification) => handleMarkAsRead(n.id)}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            ))}
            {hasMore && (
              <div className="flex items-center justify-center py-4">
                <button
                  onClick={loadMore}
                  disabled={loading}
                  className="flex items-center gap-2 text-sm font-semibold text-verde hover:text-verde-medio transition-colors px-6 py-2.5 rounded-xl hover:bg-verde-suave disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-verde/30 border-t-verde rounded-full animate-spin" />
                      Carregando...
                    </>
                  ) : (
                    'Carregar mais'
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
