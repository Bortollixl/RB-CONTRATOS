'use client'
import { ReactNode } from 'react'
import { ToastProvider } from '@/components/notifications/ToastProvider'
import { Toast } from '@/components/notifications/Toast'
import { useToast } from '@/hooks/useToast'

function ToastContainer() {
  const { toasts, dismissToast, showToast } = useToast()
  return <Toast toasts={toasts} onDismiss={dismissToast} onView={showToast} />
}

export function ClientLayout({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      {children}
      <ToastContainer />
    </ToastProvider>
  )
}
