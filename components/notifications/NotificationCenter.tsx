'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Check, ChevronRight, Trash2, Loader2, Inbox } from 'lucide-react'
import { useNotifications } from '@/hooks/useNotifications'
import { useToast } from '@/hooks/useToast'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { NOTIFICATION_CONFIG } from '@/lib/notifications/constants'
import type { Database } from '@/types/database.types'

type NotificationRow = Database['public']['Tables']['notificacoes']['Row']

const SKELETON_COUNT = 5

function NotificationSkeleton() {
  return (
    <div className="flex items-start gap-3 px-4 py-3">
      <div className="w-10 h-10 rounded-xl bg-gray-100 animate-pulse" />
      <div className="flex-1">
        <div className="w-3/4 h-4 bg-gray-100 rounded animate-pulse mb-2" />
        <div className="w-1/2 h-3 bg-gray-100 rounded animate-pulse" />
      </div>
    </div>
  )
}

export function NotificationCenter({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const router = useRouter()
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
  } = useNotifications()
  const { dismissToast, showToast } = useToast()
  const dropdownRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const [isClosing, setIsClosing] = useState(false)

  const typedNotifications = notifications as NotificationRow[]

  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        handleClose()
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') handleClose()
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen])

  const handleClose = useCallback(() => {
    setIsClosing(true)
    setTimeout(() => {
      setIsClosing(false)
      onClose()
    }, 200)
  }, [onClose])

  const handleNotificationClick = useCallback(
    async (notification: NotificationRow) => {
      await markAsRead(notification.id)

      if (notification.link) {
        router.push(notification.link)
      }
    },
    [markAsRead, router]
  )

  const handleDelete = useCallback(
    async (id: string) => {
      await deleteNotification(id)
      showToast({
        titulo: 'Notificação removida',
        mensagem: 'A notificação foi excluída com sucesso.',
        duration: 3000,
      })
    },
    [deleteNotification, showToast]
  )

  const handleMarkAllAsRead = useCallback(async () => {
    await markAllAsRead()
    showToast({
      titulo: 'Todas marcadas como lidas',
      mensagem: `${unreadCount} notificações marcadas como lidas.`,
      duration: 3000,
    })
  }, [markAllAsRead, unreadCount, showToast])

  const handleScroll = useCallback(() => {
    if (!scrollRef.current || !hasMore || loading) return
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current
    if (scrollTop + clientHeight >= scrollHeight - 50) {
      loadMore()
    }
  }, [hasMore, loading, loadMore])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50">
      <div
        className={`fixed inset-0 bg-black/10 transition-opacity duration-200 ${isClosing ? 'opacity-0' : 'opacity-100'}`}
        onClick={handleClose}
      />
      <div
        ref={dropdownRef}
        className={`absolute top-16 right-4 w-[420px] max-h-[520px] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden transition-all duration-200 origin-top-right ${
          isClosing ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <h3 className="text-base font-bold text-gray-900">Notificações</h3>
            {unreadCount > 0 && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-verde-brilho text-white">
                {unreadCount} não lidas
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="flex items-center gap-1.5 text-xs font-semibold text-verde hover:text-verde-medio transition-colors px-2 py-1.5 rounded-lg hover:bg-verde-suave"
              >
                <Check size={14} />
                Marcar todas como lidas
              </button>
            )}
            <button
              onClick={handleClose}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        <div ref={scrollRef} onScroll={handleScroll} className="flex-1 overflow-y-auto">
          {loading && typedNotifications.length === 0 ? (
            <div>
              {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
                <NotificationSkeleton key={i} />
              ))}
            </div>
          ) : groups.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4">
              <div className="w-16 h-16 rounded-2xl bg-verde-suave flex items-center justify-center text-verde mb-4">
                <Inbox size={28} />
              </div>
              <p className="text-sm font-semibold text-gray-900 mb-1">Nenhuma notificação</p>
              <p className="text-xs text-gray-500 text-center">Você não tem notificações no momento.</p>
            </div>
          ) : (
            <div>
              {groups.map((group) => (
                <div key={group.label}>
                  <div className="px-4 py-2 bg-gray-50/80">
                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">{group.label}</p>
                  </div>
                  {group.notifications.map((notification) => {
                    const n = notification as NotificationRow
                    const config = NOTIFICATION_CONFIG[n.tipo as keyof typeof NOTIFICATION_CONFIG]
                    const IconComponent = config?.icon
                    const relativeTime = formatDistanceToNow(new Date(n.criado_em), {
                      addSuffix: true,
                      locale: ptBR,
                    })

                    return (
                      <div
                        key={n.id}
                        className={`group flex items-start gap-3 px-4 py-3 cursor-pointer transition-all duration-200 hover:bg-gray-50 ${
                          !n.lida ? 'border-l-[3px] border-l-verde-brilho bg-verde-suave/30' : 'border-l-[3px] border-l-transparent'
                        }`}
                        onClick={() => handleNotificationClick(n)}
                      >
                        <div
                          className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${config?.bg || 'bg-gray-50'} ${config?.color || 'text-gray-600'}`}
                        >
                          {IconComponent && <IconComponent size={20} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-semibold truncate ${!n.lida ? 'text-gray-900' : 'text-gray-600'}`}>
                            {n.titulo}
                          </p>
                          <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{n.mensagem}</p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="text-[11px] text-gray-400 font-medium">{relativeTime}</span>
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDelete(n.id)
                          }}
                          className="flex-shrink-0 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all duration-200"
                          aria-label="Excluir notificação"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )
                  })}
                </div>
              ))}
              {hasMore && (
                <div className="flex items-center justify-center py-3">
                  <button
                    onClick={loadMore}
                    disabled={loading}
                    className="flex items-center gap-2 text-xs font-semibold text-verde hover:text-verde-medio transition-colors px-4 py-2 rounded-lg hover:bg-verde-suave disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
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

        {typedNotifications.length > 0 && (
          <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/80">
            <Link
              href="/notificacoes"
              onClick={handleClose}
              className="flex items-center justify-center gap-1.5 text-sm font-semibold text-verde hover:text-verde-medio transition-colors"
            >
              Ver todas
              <ChevronRight size={16} />
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
