'use client'
import { useEffect, useState, useCallback } from 'react'

export interface Toast {
  id: string
  titulo: string
  mensagem: string
  tipo?: string
  link?: string
  duration?: number
}

interface ToastCallbacks {
  onView?: (toast: Toast) => void
}

let toastId = 0
let listeners: Set<(toasts: Toast[]) => void> = new Set()
let currentToasts: Toast[] = []

export function useToast(callbacks?: ToastCallbacks) {
  const [toasts, setToasts] = useState<Toast[]>([])

  useEffect(() => {
    const listener = (newToasts: Toast[]) => {
      setToasts(newToasts)
    }
    listeners.add(listener)
    return () => { listeners.delete(listener) }
  }, [])

  const showToast = useCallback((params: Omit<Toast, 'id'>) => {
    const id = `toast-${++toastId}`
    const toast: Toast = { ...params, id }
    currentToasts = [...currentToasts, toast]
    listeners.forEach((l) => l(currentToasts))

    const duration = params.duration || 5000
    setTimeout(() => {
      currentToasts = currentToasts.filter((t) => t.id !== id)
      listeners.forEach((l) => l(currentToasts))
    }, duration)

    return id
  }, [])

  const dismissToast = useCallback((id: string) => {
    currentToasts = currentToasts.filter((t) => t.id !== id)
    listeners.forEach((l) => l(currentToasts))
  }, [])

  return { toasts, showToast, dismissToast }
}
