'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { LayoutDashboard, FileText, FilePlus, FilePen, Users, Building2, Download, Home, LogOut, CreditCard, ClipboardList, File, Bell, Settings, CheckCircle, Wand2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { getNomeFromEmail, getIniciais } from '@/lib/utils/saudacao'
import { NotificationCenter } from '@/components/notifications/NotificationCenter'
import { usePermissions } from '@/hooks/usePermissions'

const nav = [
  { section: 'Visão Geral', links: [{ href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }] },
  { section: 'Contratos', links: [
    { href: '/contratos', label: 'Todos os Contratos', icon: FileText },
    { href: '/aditivos', label: 'Aditivos de Contrato', icon: FilePen },
    { href: '/contratos/novo', label: 'Novo Contrato', icon: FilePlus, onlyJosinei: true },
  ]},
  { section: 'Cadastros', links: [
    { href: '/locadores', label: 'Locadores', icon: Users },
    { href: '/imoveis', label: 'Imóveis', icon: Building2 },
    { href: '/moradores', label: 'Moradores', icon: Home },
  ]},
  { section: 'Financeiro', links: [
    { href: '/pagamentos', label: 'Pagamentos', icon: CreditCard },
  ]},
  { section: 'Documentos', links: [
    { href: '/laudos/novo', label: 'Laudo de Vistoria', icon: ClipboardList },
    { href: '/templates', label: 'Templates DOCX', icon: File },
    { href: '/gerador', label: 'Gerador de Documentos', icon: Wand2 },
  ] },
  { section: 'Sistema', links: [
    { href: '/notificacoes', label: 'Notificações', icon: Bell },
    { href: '/notificacoes/configuracoes', label: 'Config. Notificações', icon: Settings },
  ] },
]

export function Sidebar({ user }: { user: { email?: string | null; user_metadata?: Record<string, any> | null } }) {
  const pathname = usePathname()
  const router = useRouter()
  const handleLogout = async () => { await createClient().auth.signOut(); router.push('/login') }
  const nome = user.email ? getNomeFromEmail(user.email) : 'Usuário'
  const iniciais = getIniciais(nome)
  const [unreadCount, setUnreadCount] = useState(0)
  const [isCenterOpen, setIsCenterOpen] = useState(false)
  const [pendingCount, setPendingCount] = useState(0)
  const { isFernanda, isJosinei, isGabriel } = usePermissions()

  useEffect(() => {
    const fetchCount = async () => {
      const sb = createClient()
      const { count, error } = await sb
        .from('notificacoes')
        .select('*', { count: 'exact', head: true })
        .eq('lida', false)

      if (!error) setUnreadCount(count || 0)
    }
    fetchCount()
  }, [])

  useEffect(() => {
    if (!isFernanda) return
    const sb = createClient()
    const fetchPending = async () => {
      const { count } = await sb.from('contratos').select('*', { count: 'exact', head: true }).eq('status', 'pendente_revisao')
      setPendingCount(count || 0)
    }
    fetchPending()
    const channel = sb.channel('sidebar-pending').on('postgres_changes', { event: '*', schema: 'public', table: 'contratos' }, fetchPending).subscribe()
    return () => { sb.removeChannel(channel) }
  }, [isFernanda])

  return (
    <>
      <aside className="fixed left-0 top-0 bottom-0 w-[280px] bg-verde flex flex-col z-50 shadow-2xl">
        <div className="px-7 pt-9 pb-6 border-b border-white/10">
          <div className="font-serif text-[28px] text-white leading-tight">RB<br/>Contratos</div>
          <div className="text-[11px] text-verde-brilho tracking-[2px] uppercase font-semibold mt-1">Sistema de Locação</div>
        </div>
        <nav className="flex-1 px-4 py-6 flex flex-col gap-1 overflow-y-auto">
          {nav.map(g => (
            <div key={g.section}>
              <p className="text-[10px] font-bold text-white/30 tracking-[2px] uppercase px-3 pt-4 pb-2">{g.section}</p>
              {g.links.map(({ href, label, icon: Icon, onlyJosinei }) => {
                if (onlyJosinei && !isJosinei && !isFernanda && !isGabriel) return null
                const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
                return (
                  <Link key={href} href={href} className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-all relative ${active ? 'bg-verde-brilho/15 text-verde-brilho' : 'text-white/65 hover:bg-white/7 hover:text-white'}`}>
                    {active && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-verde-brilho rounded-r-sm"/>}
                    <Icon size={18} className="shrink-0 opacity-80"/>{label}
                  </Link>
                )
              })}
            </div>
          ))}
          {(isFernanda || isGabriel) && (
            <div key="aprovacao">
              <p className="text-[10px] font-bold text-white/30 tracking-[2px] uppercase px-3 pt-4 pb-2">Aprovação</p>
              <Link href="/aprovacao-contratos" className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-all relative ${pathname.startsWith('/aprovacao-contratos') ? 'bg-verde-brilho/15 text-verde-brilho' : 'text-white/65 hover:bg-white/7 hover:text-white'}`}>
                {pathname.startsWith('/aprovacao-contratos') && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-verde-brilho rounded-r-sm"/>}
                <CheckCircle size={18} className="shrink-0 opacity-80"/>Aprovar Contratos
                {pendingCount > 0 && (
                  <span className="ml-auto min-w-[20px] h-5 flex items-center justify-center bg-yellow-400 text-verde text-[10px] font-bold rounded-full px-1.5">{pendingCount}</span>
                )}
              </Link>
            </div>
          )}
        </nav>
        <div className="px-6 py-5 border-t border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-verde-brilho rounded-xl flex items-center justify-center text-verde font-bold text-sm">{iniciais}</div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-[13px] font-semibold truncate">{nome}</p>
              <p className="text-white/40 text-[11px]">{user.email}</p>
            </div>
            <button
              onClick={() => setIsCenterOpen(true)}
              className="relative p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center bg-red-500 text-white text-[10px] font-bold rounded-full px-1 animate-pulse">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>
            <button onClick={handleLogout} className="text-white/40 hover:text-white transition p-1"><LogOut size={15}/></button>
          </div>
        </div>
      </aside>
      <NotificationCenter isOpen={isCenterOpen} onClose={() => setIsCenterOpen(false)} />
    </>
  )
}

