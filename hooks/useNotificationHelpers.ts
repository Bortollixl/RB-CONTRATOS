'use client'
import { useCallback } from 'react'
import { useToast } from '@/hooks/useToast'
import { useNotifications } from '@/hooks/useNotifications'
import type { NotificationType } from '@/lib/notifications/constants'

export function useNotificationHelpers() {
  const { showToast } = useToast()
  const { refetch } = useNotifications()

  const notifyAndToast = useCallback(async (params: {
    tipo: NotificationType
    titulo: string
    mensagem: string
    link?: string
    showToastMessage?: string
  }) => {
    try {
      const res = await fetch('/api/notificacoes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: params.tipo,
          titulo: params.titulo,
          mensagem: params.mensagem,
          link: params.link,
        }),
      })

      if (res.ok) {
        showToast({
          titulo: params.titulo,
          mensagem: params.mensagem,
          link: params.link,
          duration: 5000,
        })
        refetch()
      }
    } catch (error) {
      console.error('[useNotificationHelpers] Erro:', error)
    }
  }, [showToast, refetch])

  return { notifyAndToast }
}
