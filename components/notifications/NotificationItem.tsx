'use client'
import { useState, useCallback } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { NOTIFICATION_CONFIG, PRIORITY_CONFIG, type Notification } from '@/lib/notifications/constants'

interface NotificationItemProps {
  notification: Notification
  onClick: (notification: Notification) => void
  onDelete: (id: string) => void
}

export function NotificationItem({ notification, onClick, onDelete }: NotificationItemProps) {
  const [showDelete, setShowDelete] = useState(false)

  const config = NOTIFICATION_CONFIG[notification.tipo as keyof typeof NOTIFICATION_CONFIG]
  const IconComponent = config?.icon
  const priorityConfig = PRIORITY_CONFIG[notification.prioridade as keyof typeof PRIORITY_CONFIG]
  const relativeTime = formatDistanceToNow(new Date(notification.criado_em), {
    addSuffix: true,
    locale: ptBR,
  })

  const handleClick = useCallback(() => {
    onClick(notification)
  }, [notification, onClick])

  const handleDelete = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      onDelete(notification.id)
    },
    [notification.id, onDelete]
  )

  return (
    <div
      className={`group relative flex items-start gap-3 px-4 py-3 cursor-pointer transition-all duration-200 hover:bg-white ${
        !notification.lida ? 'border-l-[3px] border-l-verde-brilho bg-verde-suave/40' : 'border-l-[3px] border-l-transparent'
      }`}
      onMouseEnter={() => setShowDelete(true)}
      onMouseLeave={() => setShowDelete(false)}
      onClick={handleClick}
    >
      <div
        className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${config?.bg || 'bg-gray-50'} ${config?.color || 'text-gray-600'}`}
      >
        {IconComponent && <IconComponent size={20} />}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <p className={`text-sm font-semibold truncate ${!notification.lida ? 'text-gray-900' : 'text-gray-600'}`}>
            {notification.titulo}
          </p>
          {priorityConfig && (
            <span
              className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${priorityConfig.bg} ${priorityConfig.color}`}
            >
              {priorityConfig.label}
            </span>
          )}
        </div>
        <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{notification.mensagem}</p>
        <p className="text-[11px] text-gray-400 mt-1 font-medium">{relativeTime}</p>
      </div>

      <button
        onClick={handleDelete}
        className={`flex-shrink-0 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all duration-200 ${
          showDelete ? 'opacity-100' : 'opacity-0'
        }`}
        aria-label="Excluir notificação"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        </svg>
      </button>
    </div>
  )
}
