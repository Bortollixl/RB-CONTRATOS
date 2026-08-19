'use client'
import { useState, useEffect, useRef } from 'react'
import { Bell, X } from 'lucide-react'
import type { Toast } from '@/lib/notifications/types'

interface ToastItemProps {
  toast: Toast
  onDismiss: (id: string) => void
  onView: (toast: Toast) => void
}

function ToastItem({ toast, onDismiss, onView }: ToastItemProps) {
  const [isExiting, setIsExiting] = useState(false)
  const [progress, setProgress] = useState(100)
  const duration = toast.duration || 5000
  const startTimeRef = useRef<number>(Date.now())
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    startTimeRef.current = Date.now()

    const tick = () => {
      const elapsed = Date.now() - startTimeRef.current
      const remaining = Math.max(0, duration - elapsed)
      const pct = (remaining / duration) * 100
      setProgress(pct)

      if (remaining > 0) {
        rafRef.current = requestAnimationFrame(tick)
      }
    }

    rafRef.current = requestAnimationFrame(tick)

    const timer = setTimeout(() => {
      setIsExiting(true)
      setTimeout(() => onDismiss(toast.id), 300)
    }, duration)

    return () => {
      clearTimeout(timer)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [toast.id, duration, onDismiss])

  const handleDismiss = () => {
    setIsExiting(true)
    setTimeout(() => onDismiss(toast.id), 300)
  }

  const handleView = () => {
    onView(toast)
    handleDismiss()
  }

  return (
    <div
      className={`relative flex items-start gap-3 w-80 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden transition-all duration-300 ${
        isExiting ? 'translate-x-[120%] opacity-0' : 'translate-x-0 opacity-100'
      }`}
    >
      <div className="flex-1 p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-verde-suave flex items-center justify-center text-verde">
            <Bell size={16} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 line-clamp-1">{toast.titulo}</p>
            <p className="text-xs text-gray-500 line-clamp-2 mt-0.5">{toast.mensagem}</p>
            {toast.link && (
              <button
                onClick={handleView}
                className="mt-2 text-xs font-semibold text-verde hover:text-verde-medio transition-colors"
              >
                Visualizar
              </button>
            )}
          </div>
          <button
            onClick={handleDismiss}
            className="flex-shrink-0 p-1 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gray-100">
        <div
          className="h-full bg-verde-brilho transition-all duration-100 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  )
}

interface ToastProps {
  toasts: Toast[]
  onDismiss: (id: string) => void
  onView: (toast: Toast) => void
}

export function Toast({ toasts, onDismiss, onView }: ToastProps) {
  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col-reverse gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <ToastItem toast={toast} onDismiss={onDismiss} onView={onView} />
        </div>
      ))}
    </div>
  )
}
