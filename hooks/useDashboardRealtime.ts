'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Database } from '@/types/database.types'

type ContratoView = Database['public']['Views']['v_contratos_completo']['Row']
type ResumoEmpresa = Database['public']['Views']['v_resumo_por_empresa']['Row']
type ResumoFinanceiro = Database['public']['Functions']['resumo_financeiro']['Returns'][number]

export type RealtimeStatus = 'connecting' | 'live' | 'reconnecting' | 'polling'

const RECENTES_LIMIT = 6
const VENCENDO_LIMIT = 5
const RESUMO_REFRESH_MS = 60_000

export interface DashboardData {
  resumo: ResumoFinanceiro | null
  recentes: ContratoView[]
  porEmpresa: ResumoEmpresa[]
  vencendo: ContratoView[]
  loading: boolean
  status: RealtimeStatus
  lastUpdate: number
  refetch: () => Promise<void>
}

function applyContratoView(
  list: ContratoView[],
  row: ContratoView,
  limit?: number
): ContratoView[] {
  const next = [...list.filter((c) => c.id !== row.id), row]
  next.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
  return limit ? next.slice(0, limit) : next
}

export function useDashboardRealtime(): DashboardData {
  const [resumo, setResumo] = useState<ResumoFinanceiro | null>(null)
  const [recentes, setRecentes] = useState<ContratoView[]>([])
  const [porEmpresa, setPorEmpresa] = useState<ResumoEmpresa[]>([])
  const [vencendo, setVencendo] = useState<ContratoView[]>([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState<RealtimeStatus>('connecting')
  const [lastUpdate, setLastUpdate] = useState<number>(Date.now())

  const sbRef = useRef(createClient())
  const resumoTimer = useRef<ReturnType<typeof setInterval>>()

  const loadSnapshot = useCallback(async () => {
    const sb = sbRef.current
    const [r, rec, emp, venc] = await Promise.all([
      sb.rpc('resumo_financeiro').single() as unknown as Promise<{ data: ResumoFinanceiro | null }>,
      sb
        .from('v_contratos_completo')
        .select('id,numero,locador_nome,empresa_curto,fazenda_nome,valor_aluguel,status,dias_para_vencimento')
        .order('created_at', { ascending: false })
        .limit(RECENTES_LIMIT) as unknown as Promise<{ data: ContratoView[] | null }>,
      sb.from('v_resumo_por_empresa').select('*') as unknown as Promise<{ data: ResumoEmpresa[] | null }>,
      sb
        .from('v_contratos_completo')
        .select('id,numero,locador_nome,dias_para_vencimento')
        .in('status', ['ativo', 'pendente_renovacao'])
        .lte('dias_para_vencimento', 60)
        .order('dias_para_vencimento')
        .limit(VENCENDO_LIMIT) as unknown as Promise<{ data: ContratoView[] | null }>,
    ])
    if (r.data) setResumo(r.data)
    if (rec.data) setRecentes(rec.data)
    if (emp.data) setPorEmpresa(emp.data)
    if (venc.data) setVencendo(venc.data)
    setLastUpdate(Date.now())
  }, [])

  const refreshResumo = useCallback(async () => {
    const { data } = await sbRef.current.rpc('resumo_financeiro').single()
    if (data) {
      setResumo(data)
      setLastUpdate(Date.now())
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    const sb = sbRef.current

    Promise.all([loadSnapshot(), sb.auth.getUser()]).then(() => {
      if (!cancelled) setLoading(false)
    })

    let reconnectTimer: ReturnType<typeof setTimeout> | undefined
    const scheduleReconnect = () => {
      setStatus('polling')
      loadSnapshot()
      reconnectTimer = setTimeout(() => {
        if (cancelled) return
        channel.subscribe()
      }, 3000)
    }

    // Tabelas base cujas mudanças afetam os cards do dashboard.
    // As views (v_contratos_completo, v_resumo_por_empresa) não emitem eventos,
    // por isso assinamos as tabelas de origem e re-hidratamos as views sob demanda.
    const TABELAS = ['contratos', 'aditivos', 'moradores', 'empresas'] as const

    const channel = sb
      .channel('dashboard-contratos')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'contratos' }, async (payload) => {
        const newRow = payload.new as Partial<ContratoView>
        const oldRow = payload.old as Partial<ContratoView>
        const id = (newRow.id ?? oldRow.id) as string | undefined
        if (!id) return

        if (payload.eventType === 'DELETE') {
          setRecentes((l) => l.filter((c) => c.id !== id))
          setVencendo((l) => l.filter((c) => c.id !== id))
        } else {
          const fresh = (await sb
            .from('v_contratos_completo')
            .select('id,numero,locador_nome,empresa_curto,fazenda_nome,valor_aluguel,status,dias_para_vencimento')
            .eq('id', id)
            .maybeSingle()) as unknown as { data: ContratoView | null }
          const row = fresh.data as ContratoView | null
          if (row) {
            setRecentes((l) => applyContratoView(l, row, RECENTES_LIMIT))
            if (['ativo', 'pendente_renovacao'].includes(String(row.status)) && Number(row.dias_para_vencimento) <= 60) {
              setVencendo((l) => applyContratoView(l, row, VENCENDO_LIMIT))
            } else {
              setVencendo((l) => l.filter((c) => c.id !== id))
            }
          }
        }
        // Re-hidrata tudo (resumo, porEmpresa, recentes, vencendo) para garantir consistência
        loadSnapshot()
        setLastUpdate(Date.now())
      })
      // aditivos/moradores/empresas alteram os cards agregados — re-hidrata o snapshot completo
      .on('postgres_changes', { event: '*', schema: 'public', table: 'aditivos' }, () => {
        loadSnapshot()
        setLastUpdate(Date.now())
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'moradores' }, () => {
        loadSnapshot()
        setLastUpdate(Date.now())
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'empresas' }, () => {
        loadSnapshot()
        setLastUpdate(Date.now())
      })
      .subscribe((state) => {
        if (state === 'SUBSCRIBED') {
          setStatus('live')
          if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = undefined }
        } else if (state === 'CHANNEL_ERROR' || state === 'TIMED_OUT') {
          scheduleReconnect()
        } else {
          setStatus('connecting')
        }
      })

    resumoTimer.current = setInterval(refreshResumo, RESUMO_REFRESH_MS)
    // Re-hidrata listas + resumo periodicamente para corrigir qualquer deriva das views
    const snapshotTimer = setInterval(loadSnapshot, RESUMO_REFRESH_MS * 2)

    return () => {
      cancelled = true
      if (resumoTimer.current) clearInterval(resumoTimer.current)
      clearInterval(snapshotTimer)
      if (reconnectTimer) clearTimeout(reconnectTimer)
      sb.removeChannel(channel)
    }
  }, [loadSnapshot, refreshResumo])

  return {
    resumo,
    recentes,
    porEmpresa,
    vencendo,
    loading,
    status,
    lastUpdate,
    refetch: loadSnapshot,
  }
}
