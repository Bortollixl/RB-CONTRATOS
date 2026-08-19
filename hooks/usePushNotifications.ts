'use client'
import { useEffect, useState, useCallback } from 'react'

type PushStatus = 'idle' | 'requesting' | 'granted' | 'denied' | 'unsupported'

export function usePushNotifications() {
  const [status, setStatus] = useState<PushStatus>('idle')
  const [subscription, setSubscription] = useState<any>(null)

  const isSupported = typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator

  const initializeNovu = useCallback(async () => {
    if (typeof window !== 'undefined' && (window as any).Novu) {
      try {
        const Novu = (window as any).Novu
        await Novu.init({
          apiKey: process.env.NEXT_PUBLIC_NOVU_API_KEY,
          subscriberId: (window as any).NOVU_SUBSCRIBER_ID,
        })
        setStatus('granted')
        return true
      } catch (error) {
        console.error('[NOVU] Erro ao inicializar:', error)
        return false
      }
    }
    return false
  }, [])

  const requestPermission = useCallback(async () => {
    if (!isSupported) {
      setStatus('unsupported')
      return false
    }

    setStatus('requesting')

    try {
      const novuReady = await initializeNovu()
      if (novuReady) {
        return true
      }

      const permission = await Notification.requestPermission()
      if (permission === 'granted') {
        setStatus('granted')

        const registration = await navigator.serviceWorker.ready
        const sub = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
        })
        setSubscription(sub)

        await fetch('/api/notificacoes/push/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subscription: sub.toJSON() }),
        })

        return true
      } else {
        setStatus('denied')
        return false
      }
    } catch (error) {
      console.error('[usePushNotifications] Erro:', error)
      setStatus('denied')
      return false
    }
  }, [isSupported, initializeNovu])

  const unregister = useCallback(async () => {
    if (typeof window !== 'undefined' && (window as any).Novu) {
      try {
        await (window as any).Novu.logout()
      } catch (error) {
        console.error('[NOVU] Erro ao logout:', error)
      }
    }
    if (subscription) {
      await subscription.unsubscribe()
      setSubscription(null)
    }
    setStatus('idle')
  }, [subscription])

  useEffect(() => {
    if (!isSupported) {
      setStatus('unsupported')
      return
    }

    if (Notification.permission === 'granted') {
      initializeNovu()
    } else if (Notification.permission === 'denied') {
      setStatus('denied')
    }
  }, [isSupported, initializeNovu])

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (process.env.NEXT_PUBLIC_NOVU_API_KEY && !(window as any).Novu) {
      const script = document.createElement('script')
      script.src = 'https://cdn.jsdelivr.net/npm/@novu/notification-center@latest/dist/umd/index.js'
      script.async = true
      document.head.appendChild(script)
    }
  }, [])

  return {
    status,
    subscription,
    isSupported,
    requestPermission,
    unregister,
  }
}

