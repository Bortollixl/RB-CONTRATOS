'use client'
import { useEffect, useState, useCallback, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'

const CONTRATOS_REFRESH_MS = 45_000

export function useContratos(filtros?: { status?: string; search?: string; limit?: number }) {
  const [contratos, setContratos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState<'connecting' | 'live' | 'reconnecting' | 'polling'>('connecting')
  const [events, setEvents] = useState(0)

  const filtrosRef = useRef(filtros)
  filtrosRef.current = filtros

  const fetch = useCallback(async () => {
    const sb = createClient()
    let q = sb.from('v_contratos_completo').select('*').order('created_at', { ascending: false })
    if (filtrosRef.current?.status) q = q.eq('status', filtrosRef.current.status)
    if (filtrosRef.current?.limit) q = q.limit(filtrosRef.current.limit)
    const { data, error } = await q
    if (error) console.error('[useContratos] falha no SELECT:', error.message)
    setContratos(data ?? [])
    setLoading(false)
  }, [])

  useEffect(() => {
    let cancelled = false
    const sb = createClient()
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined
    let channel: ReturnType<typeof sb.channel> | undefined

    const subscribe = () => {
      channel = sb
        .channel('ct-rt')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'contratos' }, (payload) => {
          console.debug('[useContratos] evento realtime:', payload.eventType, payload)
          setEvents((n) => n + 1)
          fetch()
        })
        .subscribe((state) => {
          console.debug('[useContratos] estado do canal:', state)
          if (state === 'SUBSCRIBED') {
            setStatus('live')
            if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = undefined }
          } else if (state === 'CHANNEL_ERROR' || state === 'TIMED_OUT') {
            setStatus('reconnecting')
            scheduleReconnect()
          } else {
            setStatus('connecting')
          }
        })
    }

    const scheduleReconnect = () => {
      setStatus('polling')
      fetch()
      reconnectTimer = setTimeout(() => {
        if (!cancelled) subscribe()
      }, 3000)
    }

    const init = async () => {
      await fetch()
      const { data } = await sb.auth.getUser()
      if (cancelled) return
      if (!data.user) {
        console.warn('[useContratos] sem usuário autenticado — Realtime pode não entregar eventos')
      }
      subscribe()
    }

    init()

    const pollTimer = setInterval(() => {
      setStatus((s) => (s === 'live' ? 'live' : s))
      fetch()
    }, CONTRATOS_REFRESH_MS)

    return () => {
      cancelled = true
      clearInterval(pollTimer)
      if (reconnectTimer) clearTimeout(reconnectTimer)
      if (channel) sb.removeChannel(channel)
    }
  }, [fetch])

  const search = filtros?.search?.trim().toLowerCase()
  const filtered = search
    ? contratos.filter((c) =>
        [c.locador_nome, c.numero, c.imovel_municipio]
          .filter(Boolean)
          .some((v: string) => String(v).toLowerCase().includes(search))
      )
    : contratos

  return { contratos: filtered, loading, refetch: fetch, status, events }
}

export function useContrato(id: string) {
  const [contrato, setContrato] = useState<any>(null)
  const [laudo, setLaudo] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!id) return
    const sb = createClient()
    Promise.all([
      sb.from('v_contratos_completo').select('*').eq('id', id).single(),
      sb.from('laudos_vistoria').select('*').eq('contrato_id', id).maybeSingle(),
    ]).then(([{ data: c }, { data: l }]) => { setContrato(c); setLaudo(l); setLoading(false) })
  }, [id])
  return { contrato, laudo, loading }
}

export function useDocumentos(contratoId: string) {
  const [documentos, setDocumentos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [historico, setHistorico] = useState<any[]>([])
  const [historicoLoading, setHistoricoLoading] = useState(false)

  const fetchDocumentos = useCallback(async () => {
    if (!contratoId) return
    setLoading(true)
    try {
      const res = await fetch(`/api/documentos?contratoId=${contratoId}`)
      const json = await res.json()
      setDocumentos(json.documentos ?? [])
    } catch {
      setDocumentos([])
    } finally {
      setLoading(false)
    }
  }, [contratoId])

  useEffect(() => { let cancelled = false; fetchDocumentos().then(() => { if (!cancelled) return }).catch(() => {}) }, [fetchDocumentos])

  const buscarDocumento = useCallback(async (id: string) => {
    const res = await fetch(`/api/documentos/${id}`)
    return res.json()
  }, [])

  const fetchHistorico = useCallback(async (documentoId: string) => {
    if (!documentoId) return
    setHistoricoLoading(true)
    try {
      const res = await fetch(`/api/documentos/${documentoId}/historico`)
      const json = await res.json()
      setHistorico(json.historico ?? [])
    } catch {
      setHistorico([])
    } finally {
      setHistoricoLoading(false)
    }
  }, [])

  return { documentos, loading, refetch: fetchDocumentos, buscarDocumento, fetchHistorico, historico, historicoLoading }
}

export function useDocumento(documentoId: string | null) {
  const [documento, setDocumento] = useState<any>(null)
  const [historico, setHistorico] = useState<any[]>([])
  const [loading, setLoading] = useState(!!documentoId)
  const [historicoLoading, setHistoricoLoading] = useState(false)

  const fetchDocumento = useCallback(async () => {
    if (!documentoId) return
    setLoading(true)
    try {
      const res = await fetch(`/api/documentos/${documentoId}`)
      const json = await res.json()
      setDocumento(json.documento ?? null)
      setHistorico(json.historico ?? [])
    } catch {
      setDocumento(null)
      setHistorico([])
    } finally {
      setLoading(false)
    }
  }, [documentoId])

  useEffect(() => { if (documentoId) fetchDocumento() }, [fetchDocumento])

  const refresh = useCallback(async () => {
    setHistoricoLoading(true)
    try {
      const res = await fetch(`/api/documentos/${documentoId}/historico`)
      const json = await res.json()
      setHistorico(json.historico ?? [])
    } catch {
      setHistorico([])
    } finally {
      setHistoricoLoading(false)
    }
  }, [documentoId])

  return { documento, historico, loading, historicoLoading, refetch: fetchDocumento, refetchHistorico: refresh }
}

export function useEmpresas() {
  const [empresas, setEmpresas] = useState<any[]>([])
  useEffect(() => { createClient().from('empresas').select('id,nome,nome_curto').eq('ativo', true).order('nome').then(({ data }) => setEmpresas(data ?? [])) }, [])
  return { empresas }
}

export function useFazendas(empresaId?: string) {
  const [fazendas, setFazendas] = useState<any[]>([])
  useEffect(() => {
    if (!empresaId) { setFazendas([]); return }
    createClient().from('fazendas').select('id,nome,empresa_id,centro_custo').eq('empresa_id', empresaId).eq('ativo', true).order('nome').then(({ data }) => setFazendas(data ?? []))
  }, [empresaId])
  return { fazendas }
}

export function useLocadores() {
  const [locadores, setLocadores] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const fetch = async () => {
    const { data } = await createClient().from('locadores').select('*').eq('ativo', true).order('nome')
    setLocadores(data ?? []); setLoading(false)
  }
  useEffect(() => { fetch() }, [])
  return { locadores, loading, refetch: fetch }
}

export function useLocadoresSearch(search?: string) {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const fetch = useCallback(async () => {
    setLoading(true)
    let q = createClient().from('locadores').select('id,nome,cpf_cnpj,tipo_vinculo,email,telefone,endereco,numero,cep,municipio,estado,nacionalidade,estado_civil,profissao,rg,ativo').eq('ativo', true).order('nome')
    if (search) q = q.or(`nome.ilike.%${search}%,cpf_cnpj.ilike.%${search}%,municipio.ilike.%${search}%`)
    const { data } = await q
    setItems(data ?? []); setLoading(false)
  }, [search])
  useEffect(() => { fetch() }, [fetch])
  return { items, loading, refetch: fetch }
}

export function useImoveisSearch(search?: string, locadorId?: string) {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const fetch = useCallback(async () => {
    setLoading(true)
    let q = createClient().from('imoveis').select('id,locador_id,endereco,numero,cep,municipio,estado').order('endereco')
    if (locadorId) q = q.eq('locador_id', locadorId)
    if (search) q = q.or(`endereco.ilike.%${search}%,municipio.ilike.%${search}%,cep.ilike.%${search}%`)
    const { data } = await q
    setItems(data ?? []); setLoading(false)
  }, [search, locadorId])
  useEffect(() => { fetch() }, [fetch])
  return { items, loading, refetch: fetch }
}

export function useMunicipios(search?: string) {
  const [municipios, setMunicipios] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const fetch = useCallback(async () => {
    setLoading(true)
    let q = createClient().from('municipios').select('id,nome,uf').order('nome')
    if (search) q = q.or(`nome.ilike.%${search}%,uf.ilike.%${search}%`)
    const { data } = await q
    setMunicipios(data ?? [])
    setLoading(false)
  }, [search])
  useEffect(() => { fetch() }, [fetch])
  return { municipios, loading, refetch: fetch }
}

export function useResumoFinanceiro() {
  const [resumo, setResumo] = useState<any>(null)
  useEffect(() => { createClient().rpc('resumo_financeiro').single().then(({ data }) => setResumo(data)) }, [])
  return { resumo }
}

const PAG_STATUS: Record<string, { label: string; cls: string }> = {
  PENDING:   { label: 'Pendente',  cls: 'bg-yellow-100 text-yellow-700' },
  RECEIVED:  { label: 'Recebido',  cls: 'bg-green-100 text-green-700' },
  OVERDUE:    { label: 'Vencido',   cls: 'bg-red-100 text-red-700' },
  CONFIRMED:  { label: 'Confirmado', cls: 'bg-green-100 text-green-700' },
  CANCELLED:  { label: 'Cancelado', cls: 'bg-gray-100 text-gray-500' },
  REFUNDED:   { label: 'Estornado', cls: 'bg-purple-100 text-purple-700' },
}
export const pagamentoStatus = (s: string) => PAG_STATUS[s] ?? { label: s, cls: 'bg-gray-100 text-gray-500' }

export function usePagamentos(status?: string) {
  const [pagamentos, setPagamentos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const refetch = useCallback(async () => {
    setLoading(true)
    const q = status ? `?status=${status}` : ''
    const { data } = await fetch(`/api/pagamentos${q}`).then(r => r.json()).catch(() => ({ data: { pagamentos: [] } }))
    setPagamentos(data?.pagamentos ?? [])
    setLoading(false)
  }, [status])
  useEffect(() => { refetch() }, [refetch])
  return { pagamentos, loading, refetch }
}

export { useNotifications } from './useNotifications'
export { useToast } from './useToast'
export { usePushNotifications } from './usePushNotifications'
export { useNotificationHelpers } from './useNotificationHelpers'
export { usePermissions } from './usePermissions'
