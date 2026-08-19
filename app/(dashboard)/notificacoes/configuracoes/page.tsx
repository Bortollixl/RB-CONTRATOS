'use client'
import { useState, useEffect } from 'react'
import { Bell, BellOff, Monitor, Smartphone, Mail, Volume2, VolumeX } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { usePushNotifications } from '@/hooks/usePushNotifications'

export default function NotificacoesConfiguracoesPage() {
  const { status, isSupported, requestPermission, unregister } = usePushNotifications()
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [preferences, setPreferences] = useState({
    push: true,
    email: true,
    toast: true,
    som: true,
  })

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleTogglePush = async () => {
    setLoading(true)
    try {
      if (status === 'granted') {
        await unregister()
      } else {
        await requestPermission()
      }
    } finally {
      setLoading(false)
    }
  }

  if (!mounted) {
    return (
      <div className="p-10">
        <div className="mb-8">
          <h1 className="font-serif text-4xl text-gray-900">Configurações de Notificação</h1>
          <p className="text-sm text-gray-400 mt-1">Gerencie como você recebe notificações via NOVU</p>
        </div>
        <div className="max-w-2xl space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-base font-bold text-gray-900">Notificações Push (NOVU)</h2>
              <p className="text-sm text-gray-500 mt-1">Receba notificações no navegador mesmo quando estiver offline</p>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-verde-suave flex items-center justify-center text-verde">
                    <BellOff size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Notificações do Navegador</p>
                    <p className="text-xs text-gray-500">Carregando...</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-10">
      <div className="mb-8">
        <h1 className="font-serif text-4xl text-gray-900">Configurações de Notificação</h1>
        <p className="text-sm text-gray-400 mt-1">Gerencie como você recebe notificações via NOVU</p>
      </div>

      <div className="max-w-2xl space-y-6">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-base font-bold text-gray-900">Notificações Push (NOVU)</h2>
            <p className="text-sm text-gray-500 mt-1">Receba notificações no navegador mesmo quando estiver offline</p>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-verde-suave flex items-center justify-center text-verde">
                  {status === 'granted' ? <Bell size={20} /> : <BellOff size={20} />}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Notificações do Navegador</p>
                  <p className="text-xs text-gray-500">
                    {!isSupported
                      ? 'Seu navegador não suporta notificações push'
                      : status === 'granted'
                      ? 'Ativadas — você receberá push via NOVU quando estiver offline'
                      : status === 'denied'
                      ? 'Bloqueadas — ative nas configurações do navegador'
                      : 'Clique para ativar'}
                  </p>
                </div>
              </div>
              <button
                onClick={handleTogglePush}
                disabled={!isSupported || loading}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  status === 'granted' ? 'bg-verde' : 'bg-gray-200'
                } disabled:opacity-50`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    status === 'granted' ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-base font-bold text-gray-900">Preferências Gerais</h2>
            <p className="text-sm text-gray-500 mt-1">Escolha como deseja receber suas notificações</p>
          </div>
          <div className="p-6 space-y-4">
            {[
              { key: 'push', label: 'Notificações Push NOVU', desc: 'Receber push no navegador via NOVU', icon: Smartphone },
              { key: 'toast', label: 'Toasts na Tela', desc: 'Exibir toasts elegantes no sistema', icon: Monitor },
              { key: 'som', label: 'Som', desc: 'Reproduzir som ao receber notificação', icon: preferences.som ? Volume2 : VolumeX },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-600">
                    <item.icon size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{item.label}</p>
                    <p className="text-xs text-gray-500">{item.desc}</p>
                  </div>
                </div>
                <button
                  onClick={() => setPreferences((p) => ({ ...p, [item.key]: !p[item.key as keyof typeof p] }))}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    preferences[item.key as keyof typeof preferences] ? 'bg-verde' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      preferences[item.key as keyof typeof preferences] ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-verde-suave/50 rounded-2xl border border-verde/10 p-6">
          <div className="flex items-start gap-3">
            <Bell size={20} className="text-verde mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-verde-medio">Dica</p>
              <p className="text-xs text-gray-600 mt-1">
                Ao ativar as notificações push via NOVU, você receberá alertas importantes mesmo quando o sistema estiver fechado.
                Clique no ícone de sino no menu lateral para ver suas notificações.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
