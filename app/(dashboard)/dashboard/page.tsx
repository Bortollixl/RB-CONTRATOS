'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { FileText, TrendingUp, AlertTriangle, XCircle, ArrowUpRight, Clock, ChevronRight } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import Link from 'next/link'
import { formatMoney } from '@/lib/utils/formatters'
import { getSaudacao, getNomeFromEmail } from '@/lib/utils/saudacao'
import { useDashboardRealtime } from '@/hooks/useDashboardRealtime'
import { usePermissions } from '@/hooks/usePermissions'

const STATUS_DOT: Record<string, { label: string; cls: string }> = {
  live: { label: 'Ao vivo', cls: 'bg-verde' },
  connecting: { label: 'Conectando…', cls: 'bg-yellow-400' },
  reconnecting: { label: 'Reconectando…', cls: 'bg-yellow-400 animate-pulse' },
  polling: { label: 'Atualizando', cls: 'bg-blue-400' },
}

function StatCard({ label, value, delta, icon: Icon, color = 'verde' }: any) {
  const palette = {
    verde:  { bg: 'bg-verde-suave',  icon: 'text-verde',      bar: 'from-verde-brilho to-verde-medio' },
    yellow: { bg: 'bg-yellow-50',    icon: 'text-yellow-600', bar: 'from-yellow-400 to-yellow-500' },
    red:    { bg: 'bg-red-50',       icon: 'text-red-500',    bar: 'from-red-400 to-red-500' },
    blue:   { bg: 'bg-blue-50',      icon: 'text-blue-600',    bar: 'from-blue-400 to-blue-500' },
  } as const
  const c = palette[(color as keyof typeof palette) ?? 'verde']
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 relative overflow-hidden hover:-translate-y-0.5 transition-transform shadow-sm hover:shadow-md">
      <div className={`absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r ${c.bar}`}/>
      <div className="flex items-start justify-between mb-4">
        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">{label}</p>
        <div className={`w-9 h-9 rounded-xl ${c.bg} flex items-center justify-center`}><Icon size={17} className={c.icon}/></div>
      </div>
      <div className="font-serif text-4xl text-gray-900 leading-none">{value}</div>
      {delta && <p className="text-xs text-verde-claro font-medium mt-2">{delta}</p>}
    </div>
  )
}

function VencChip({ dias }: { dias: number | null }) {
  if (dias == null) return <span className="text-xs font-semibold text-gray-400">—</span>
  if (dias <= 0)  return <span className="text-xs font-semibold text-red-500">Vencido</span>
  if (dias <= 15) return <span className="text-xs font-semibold text-red-500">Em {dias}d</span>
  if (dias <= 30) return <span className="text-xs font-semibold text-yellow-500">Em {dias}d</span>
  return <span className="text-xs font-semibold text-verde">Em {dias}d</span>
}

export default function DashboardPage() {
  const { resumo, recentes, porEmpresa, vencendo, loading, status } = useDashboardRealtime()
  const { isFernanda, isGabriel } = usePermissions()
  const [nomeUsuario, setNomeUsuario] = useState('')
  const [pendingCount, setPendingCount] = useState(0)

  useEffect(() => {
    createClient().auth.getUser().then(({ data }) => {
      if (data.user?.email) setNomeUsuario(getNomeFromEmail(data.user.email))
    })
  }, [])

  useEffect(() => {
    if (!isFernanda && !isGabriel) return
    const sb = createClient()
    const fetchPending = async () => {
      const { count } = await sb.from('contratos').select('*', { count: 'exact', head: true }).eq('status', 'pendente_revisao')
      setPendingCount(count || 0)
    }
    fetchPending()
    const channel = sb.channel('dashboard-pending').on('postgres_changes', { event: '*', schema: 'public', table: 'contratos' }, fetchPending).subscribe()
    return () => { sb.removeChannel(channel) }
  }, [isFernanda, isGabriel])

  const saudacao = getSaudacao()
  const hoje = format(new Date(), "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR })
  const paleta = ['bg-verde','bg-verde-brilho','bg-ouro','bg-blue-400','bg-purple-400','bg-pink-400']

  return (
    <div className="p-10 max-w-[1400px]">
      <div className="flex items-end justify-between mb-10">
        <div>
          <h1 className="font-serif text-4xl text-gray-900 leading-tight">{saudacao}, {nomeUsuario || 'Usuário'} 👋</h1>
          <p className="text-sm text-gray-400 mt-1.5 capitalize">{hoje}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-full">
            <span className={`w-2 h-2 rounded-full ${STATUS_DOT[status].cls}`} />
            {STATUS_DOT[status].label}
          </span>
          <Link href="/contratos/novo" className="inline-flex items-center gap-2 bg-verde text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-verde-medio transition shadow-sm">+ Novo Contrato</Link>
        </div>
      </div>

      {(isFernanda || isGabriel) && pendingCount > 0 && (
        <Link href="/aprovacao-contratos" className="mb-6 flex items-center gap-4 bg-yellow-50 border border-yellow-200 rounded-2xl p-5 hover:bg-yellow-100 transition">
          <div className="w-10 h-10 rounded-xl bg-yellow-100 flex items-center justify-center text-yellow-600 shrink-0">
            <AlertTriangle size={20} />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-yellow-800">Há {pendingCount} contrato{pendingCount > 1 ? 's' : ''} pendente{pendingCount > 1 ? 's' : ''} de aprovação</p>
            <p className="text-xs text-yellow-600 mt-0.5">Clique aqui para ir até a página de aprovação de contratos.</p>
          </div>
          <ChevronRight size={18} className="text-yellow-500" />
        </Link>
      )}

      {loading ? (
        <div className="grid grid-cols-4 gap-5 mb-8">{[...Array(4)].map((_,i)=><div key={i} className="bg-white rounded-2xl border h-36 animate-pulse"/>)}</div>
      ) : (
        <div className="grid grid-cols-4 gap-5 mb-8">
          <StatCard label="Contratos Ativos"    value={resumo?.total_contratos_ativos??0} delta="↑ 3 novos este mês"       icon={FileText}      color="verde"/>
          <StatCard label="Valor Mensal Total"  value={formatMoney(resumo?.valor_mensal_total??0)} delta="Aluguel ativo total" icon={TrendingUp}    color="blue"/>
          <StatCard label="Vencendo em 30 dias" value={resumo?.vencendo_30_dias??0}        delta="Requerem atenção"          icon={AlertTriangle} color="yellow"/>
          <StatCard label="Encerrados este ano" value={resumo?.encerrados_ano??0}           delta="Incluindo antecipados"     icon={XCircle}       color="red"/>
        </div>
      )}

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Contratos Recentes</h2>
            <Link href="/contratos" className="text-xs text-verde font-semibold flex items-center gap-1 hover:gap-2 transition-all">Ver todos <ChevronRight size={13}/></Link>
          </div>
          <div className="divide-y divide-gray-50">
            {loading ? [...Array(5)].map((_,i)=><div key={i} className="px-6 py-4 h-14 animate-pulse bg-gray-50/50"/>) :
            recentes.map(c=>(
              <Link key={c.id} href={`/contratos/${c.id}`} className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50/60 transition group block">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-900">{c.numero}</span>
                    <span className="text-[10px] px-2 py-0.5 bg-verde-suave text-verde rounded font-semibold">{c.empresa_curto}</span>
                  </div>
                  <p className="text-xs text-gray-400 truncate mt-0.5">{c.locador_nome} • {c.fazenda_nome}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-verde font-mono">{formatMoney(Number(c.valor_aluguel))}</p>
                  <VencChip dias={c.dias_para_vencimento}/>
                </div>
                <ArrowUpRight size={14} className="text-verde opacity-0 group-hover:opacity-100 transition"/>
              </Link>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="px-6 py-5 border-b border-gray-100"><h2 className="font-semibold text-gray-900">Por Empresa</h2></div>
            <div className="p-6 flex flex-col gap-4">
              {loading ? [...Array(4)].map((_,i)=><div key={i} className="h-4 bg-gray-100 rounded animate-pulse"/>) :
              porEmpresa.slice(0,6).map((e:any,i:number)=>{
                const total = porEmpresa.reduce((s:number,x:any)=>s+(x.contratos_ativos||0),0)
                const pct = total>0?Math.round(((e.contratos_ativos||0)/total)*100):0
                return (
                  <div key={e.nome_curto} className="flex items-center gap-3">
                    <div className={`w-2.5 h-2.5 rounded-full ${paleta[i]} shrink-0`}/>
                    <span className="text-sm text-gray-700 flex-1 truncate">{e.nome_curto}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden"><div className={`h-full ${paleta[i]} rounded-full`} style={{width:`${pct}%`}}/></div>
                      <span className="text-xs font-bold text-gray-500 w-6 text-right">{e.contratos_ativos}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-2">
              <Clock size={15} className="text-yellow-500"/>
              <h2 className="font-semibold text-gray-900">Próximos Vencimentos</h2>
            </div>
            <div className="p-6 flex flex-col gap-3">
              {loading ? [...Array(4)].map((_,i)=><div key={i} className="h-10 bg-gray-100 rounded-xl animate-pulse"/>) :
              vencendo.length===0 ? <p className="text-sm text-gray-400 text-center py-4">Sem vencimentos próximos</p> :
              vencendo.map(c=>(
                <Link key={c.id} href={`/contratos/${c.id}`} className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3 hover:bg-verde-suave transition">
                  <div>
                    <p className="text-xs font-bold text-gray-700">{c.numero}</p>
                    <p className="text-[11px] text-gray-400 truncate max-w-[120px]">{c.locador_nome}</p>
                  </div>
                  <VencChip dias={c.dias_para_vencimento}/>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
