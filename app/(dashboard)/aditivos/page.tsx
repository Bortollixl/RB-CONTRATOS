'use client'
import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Database } from '@/types/database.types'
import { Search, Plus, FileText, X, Save, Eye, Trash2, ChevronDown, ChevronRight } from 'lucide-react'
import { usePermissions } from '@/hooks/usePermissions'

type Aditivo = Database['public']['Tables']['aditivos']['Row']
type AditivoInsert = Database['public']['Tables']['aditivos']['Insert']
type TipoAditivo = Database['public']['Enums']['tipo_aditivo_enum']
type StatusAditivo = Database['public']['Enums']['status_aditivo_enum']

const TIPOS_ADITIVO: { tipo: TipoAditivo; label: string; icone: string; descricao: string }[] = [
  { tipo: 'RECIBO_QUITACAO', label: 'Recibo de Quitação', icone: '✅', descricao: 'Aditivo de recibo de quitação.' },
  { tipo: 'ALTERACAO_CONTA', label: 'Alteração de Conta', icone: '🏦', descricao: 'Aditivo para alteração de dados bancários.' },
  { tipo: 'ALTERACAO_ENDERECO', label: 'Alteração de Endereço', icone: '📍', descricao: 'Aditivo para alteração de endereço.' },
  { tipo: 'ALTERACAO_CNPJ_INCORPORACAO', label: 'Alteração de CNPJ / Incorporação', icone: '🏢', descricao: 'Aditivo para alteração de CNPJ ou incorporação.' },
  { tipo: 'COM_CAUCAO_MULTA', label: 'Com Caução / Multa', icone: '⚖️', descricao: 'Aditivo com caução ou multa.' },
  { tipo: 'RENOVACAO', label: 'Renovação', icone: '🔄', descricao: 'Aditivo de renovação contratual.' },
]

const STATUS_ADITIVO: Record<StatusAditivo, { label: string; cls: string; icone: string }> = {
  pendente: { label: 'Pendente', cls: 'bg-yellow-100 text-yellow-700', icone: '⏳' },
  assinado: { label: 'Assinado', cls: 'bg-green-100 text-green-700', icone: '✅' },
  cancelado: { label: 'Cancelado', cls: 'bg-red-100 text-red-700', icone: '🚫' },
}

const ic = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition bg-white"

export default function AditivosPage() {
  const router = useRouter()
  const { isJosinei, isFernanda, isGabriel, loading: permLoading } = usePermissions()
  const [aditivos, setAditivos] = useState<(Aditivo & { contrato?: any })[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<(Aditivo & { contrato?: any }) | null>(null)
  const [formAberto, setFormAberto] = useState(false)
  const [editando, setEditando] = useState<Aditivo & { contrato?: any } | null>(null)
  const [saving, setSaving] = useState(false)
  const [contratos, setContratos] = useState<any[]>([])
  const [contratoFiltro, setContratoFiltro] = useState('')
  const [showContratoSelect, setShowContratoSelect] = useState(false)

  const canCreate = isJosinei || isFernanda || isGabriel

  const [form, setForm] = useState<any>({
    contrato_id: '',
    tipo_aditivo: '' as TipoAditivo | '',
    data_aditivo: '',
    descricao: '',
    numero_aditivo: '' as Database['public']['Enums']['numero_contrato_enum'] | '',
    status: 'pendente' as StatusAditivo,
    novo_valor_aluguel: '',
    nova_agencia: '',
    nova_conta: '',
    novo_banco: '',
    novo_cnpj: '',
    novo_endereco: '',
    novo_tipo_conta: '' as Database['public']['Enums']['tipo_conta_enum'] | '',
    testemunha1_nome: '',
    testemunha1_cpf: '',
    testemunha2_nome: '',
    testemunha2_cpf: '',
  })

  const sb = createClient() as any

  const fetchContratos = useCallback(async () => {
    const { data } = await sb
      .from('v_contratos_completo')
      .select('id,numero,locador_nome,imovel_endereco,imovel_municipio,valor_aluguel,status')
      .order('created_at', { ascending: false })
    setContratos(data ?? [])
  }, [sb])

  const fetchAditivos = useCallback(async () => {
    setLoading(true)
    try {
      const { data, error } = await sb
        .from('aditivos')
        .select('id, contrato_id, tipo_aditivo, data_aditivo, descricao, numero_aditivo, status, created_at')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('[Aditivos] Falha ao listar:', error)
        setError(error.message || 'Erro ao carregar aditivos.')
        setAditivos([])
        return
      }

      setAditivos(data ?? [])
    } catch (error) {
      console.error('Erro ao buscar aditivos:', error)
    } finally {
      setLoading(false)
    }
  }, [sb])

  useEffect(() => {
    fetchContratos()
    fetchAditivos()
  }, [fetchContratos, fetchAditivos])

  const aditivosFiltrados = search.trim() || contratoFiltro
    ? aditivos.filter((a) => {
        const matchSearch = !search.trim() ||
          `${a.descricao ?? ''} ${a.tipo_aditivo} ${a.numero_aditivo ?? ''} ${a.contrato?.numero ?? ''}`
            .toLowerCase()
            .includes(search.toLowerCase())
        const matchContrato = !contratoFiltro || a.contrato_id === contratoFiltro
        return matchSearch && matchContrato
      })
    : aditivos

  const aditivosPorContrato = aditivosFiltrados.reduce((acc, a) => {
    const key = a.contrato_id
    if (!acc[key]) acc[key] = []
    acc[key].push(a)
    return acc
  }, {} as Record<string, (Aditivo & { contrato?: any })[]>)

  const handleNovo = () => {
    setEditando(null)
    setForm({
      contrato_id: '',
      tipo_aditivo: '' as TipoAditivo | '',
      data_aditivo: new Date().toISOString().split('T')[0],
      descricao: '',
      numero_aditivo: '' as Database['public']['Enums']['numero_contrato_enum'] | '',
      status: 'pendente' as StatusAditivo,
      novo_valor_aluguel: '',
      nova_agencia: '',
      nova_conta: '',
      novo_banco: '',
      novo_cnpj: '',
      novo_endereco: '',
      novo_tipo_conta: '' as Database['public']['Enums']['tipo_conta_enum'] | '',
      testemunha1_nome: '',
      testemunha1_cpf: '',
      testemunha2_nome: '',
      testemunha2_cpf: '',
    })
    setFormAberto(true)
  }

  const handleEditar = (a: Aditivo & { contrato?: any }) => {
    setEditando(a)
    setForm({
      contrato_id: a.contrato_id,
      tipo_aditivo: a.tipo_aditivo,
      data_aditivo: a.data_aditivo,
      descricao: a.descricao ?? '',
      numero_aditivo: a.numero_aditivo ?? '',
      status: a.status ?? 'pendente',
      novo_valor_aluguel: a.novo_valor_aluguel ?? '',
      nova_agencia: a.nova_agencia ?? '',
      nova_conta: a.nova_conta ?? '',
      novo_banco: a.novo_banco ?? '',
      novo_cnpj: a.novo_cnpj ?? '',
      novo_endereco: a.novo_endereco ?? '',
      novo_tipo_conta: a.novo_tipo_conta ?? '',
      testemunha1_nome: a.testemunha1_nome ?? '',
      testemunha1_cpf: a.testemunha1_cpf ?? '',
      testemunha2_nome: a.testemunha2_nome ?? '',
      testemunha2_cpf: a.testemunha2_cpf ?? '',
    })
    setFormAberto(true)
  }

  const handleSave = async () => {
    if (!form.contrato_id) return alert('Selecione um contrato.')
    if (!form.tipo_aditivo) return alert('Selecione o tipo de aditivo.')
    if (!form.data_aditivo) return alert('Informe a data do aditivo.')

    setSaving(true)
    try {
      const payload: AditivoInsert = {
        contrato_id: form.contrato_id,
        tipo_aditivo: form.tipo_aditivo as TipoAditivo,
        data_aditivo: form.data_aditivo,
        descricao: clean(form.descricao),
        numero_aditivo: clean(form.numero_aditivo) as Database['public']['Enums']['numero_contrato_enum'] | null,
        status: (form.status || 'pendente') as StatusAditivo,
        novo_valor_aluguel: toNum(form.novo_valor_aluguel),
        nova_agencia: clean(form.nova_agencia),
        nova_conta: clean(form.nova_conta),
        novo_banco: clean(form.novo_banco),
        novo_cnpj: clean(form.novo_cnpj),
        novo_endereco: clean(form.novo_endereco),
        novo_tipo_conta: clean(form.novo_tipo_conta) as Database['public']['Enums']['tipo_conta_enum'] | null,
        testemunha1_nome: clean(form.testemunha1_nome),
        testemunha1_cpf: clean(form.testemunha1_cpf),
        testemunha2_nome: clean(form.testemunha2_nome),
        testemunha2_cpf: clean(form.testemunha2_cpf),
      }

      if (editando) {
        await sb.from('aditivos').update(payload).eq('id', editando.id)
      } else {
        await sb.from('aditivos').insert(payload)
      }

      setFormAberto(false)
      setEditando(null)
      await fetchAditivos()
    } catch (error) {
      console.error('Erro ao salvar aditivo:', error)
      alert('Erro ao salvar aditivo.')
    } finally {
      setSaving(false)
    }
  }

  const handleExcluir = async (id: string) => {
    if (!confirm('Excluir este aditivo?')) return
    try {
      await sb.from('aditivos').delete().eq('id', id)
      if (selected?.id === id) setSelected(null)
      await fetchAditivos()
    } catch (error) {
      console.error('Erro ao excluir aditivo:', error)
    }
  }

  const handleStatusChange = async (id: string, status: StatusAditivo) => {
    try {
      await sb.from('aditivos').update({ status }).eq('id', id)
      await fetchAditivos()
      if (selected?.id === id) {
        setSelected((prev) => prev ? { ...prev, status } : null)
      }
    } catch (error) {
      console.error('Erro ao atualizar status:', error)
    }
  }

  const s = (key: string, value: any) => setForm((f: any) => ({ ...f, [key]: value }))

  const clean = (v: any) => (v === '' || v === null || v === undefined ? null : v)
  const toNum = (v: any) => (v === '' || v === null || v === undefined ? null : Number(v))

  const mostraCamposBanco = form.tipo_aditivo === 'ALTERACAO_CONTA'
  const mostraCamposEndereco = form.tipo_aditivo === 'ALTERACAO_ENDERECO'
  const mostraCamposCnpj = form.tipo_aditivo === 'ALTERACAO_CNPJ_INCORPORACAO'
  const mostraCamposValor = ['COM_CAUCAO_MULTA', 'RENOVACAO'].includes(form.tipo_aditivo as string)
  const mostraTestemunhas = ['RECIBO_QUITACAO', 'COM_CAUCAO_MULTA', 'RENOVACAO'].includes(form.tipo_aditivo as string)

  return (
    <div className="p-10">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="font-serif text-4xl text-gray-900">Aditivos</h1>
          <p className="text-sm text-gray-400 mt-1">
            {aditivos.length} aditivo{aditivos.length !== 1 ? 's' : ''} cadastrado{aditivos.length !== 1 ? 's' : ''}
          </p>
        </div>
        {canCreate && (
          <button
            onClick={handleNovo}
            className="inline-flex items-center gap-2 bg-verde text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-verde-medio transition shadow-sm"
          >
            <Plus size={16} /> Novo Aditivo
          </button>
        )}
      </div>

      <div className="flex items-center gap-3 mb-6">
        <div className="flex-1 flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2">
          <Search size={14} className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder="Buscar aditivos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent text-sm outline-none w-full placeholder:text-gray-400"
          />
        </div>
        <div className="relative">
          <button
            onClick={() => setShowContratoSelect(!showContratoSelect)}
            className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm hover:border-verde/40 transition"
          >
            <FileText size={14} className="text-gray-400" />
            {contratoFiltro ? (contratos.find(c => c.id === contratoFiltro)?.numero ?? 'Contrato') : 'Todos os Contratos'}
            <ChevronDown size={14} className="text-gray-400" />
          </button>
          {showContratoSelect && (
            <div className="absolute right-0 top-full mt-1 w-72 bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-64 overflow-auto">
              <div className="p-2">
                <button
                  onClick={() => { setContratoFiltro(''); setShowContratoSelect(false) }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${!contratoFiltro ? 'bg-verde-suave text-verde' : 'hover:bg-gray-50'}`}
                >
                  Todos os Contratos
                </button>
                {contratos.map(c => (
                  <button
                    key={c.id}
                    onClick={() => { setContratoFiltro(c.id); setShowContratoSelect(false) }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${contratoFiltro === c.id ? 'bg-verde-suave text-verde' : 'hover:bg-gray-50'}`}
                  >
                    <span className="font-medium">{c.numero}</span>
                    <span className="text-gray-400 text-xs ml-2">{c.locador_nome}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <aside className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-sm text-gray-700">Lista de Aditivos</h2>
            </div>
            <div className="max-h-[calc(100vh-300px)] overflow-y-auto">
              {loading ? (
                <div className="p-4 space-y-3">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-12 bg-gray-100 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : Object.keys(aditivosPorContrato).length === 0 ? (
                <div className="p-8 text-center text-gray-400">
                  <FileText size={32} className="mx-auto mb-2 opacity-20" />
                  <p className="text-sm">Nenhum aditivo encontrado.</p>
                </div>
              ) : (
                Object.entries(aditivosPorContrato).map(([contratoId, ads]) => {
                  const contrato = ads[0]?.contrato
                  return (
                    <div key={contratoId} className="border-b border-gray-50 last:border-b-0">
                      <div className="px-5 py-3 bg-gray-50/50">
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                          {contrato?.numero ?? 'Contrato'} — {contrato?.locador_nome ?? ''}
                        </p>
                      </div>
                      {ads.map((a) => {
                        const cfg = TIPOS_ADITIVO.find(t => t.tipo === a.tipo_aditivo)
                        const status = STATUS_ADITIVO[a.status as StatusAditivo] ?? STATUS_ADITIVO.pendente
                        return (
                          <button
                            key={a.id}
                            onClick={() => setSelected(a)}
                            className={`w-full text-left px-5 py-3 transition border-l-2 ${
                              selected?.id === a.id
                                ? 'bg-verde-suave border-verde'
                                : 'border-transparent hover:bg-gray-50'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-gray-800">
                                {cfg?.icone ?? '📄'} {cfg?.label ?? a.tipo_aditivo}
                              </span>
                              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${status.cls}`}>
                                {status.icone} {status.label}
                              </span>
                            </div>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {a.data_aditivo ? new Date(a.data_aditivo + 'T00:00:00').toLocaleDateString('pt-BR') : ''}
                              {a.numero_aditivo && ` · ${a.numero_aditivo}`}
                            </p>
                          </button>
                        )
                      })}
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </aside>

        <main className="lg:col-span-2">
          {selected ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    {(() => {
                      const cfg = TIPOS_ADITIVO.find(t => t.tipo === selected.tipo_aditivo)
                      return <span className="text-2xl">{cfg?.icone ?? '📄'}</span>
                    })()}
                    <h2 className="font-serif text-2xl text-gray-900">
                      {TIPOS_ADITIVO.find(t => t.tipo === selected.tipo_aditivo)?.label ?? selected.tipo_aditivo}
                    </h2>
                  </div>
                  <p className="text-sm text-gray-500">
                    Contrato: {selected.contrato?.numero} — {selected.contrato?.locador_nome}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {STATUS_ADITIVO[selected.status as StatusAditivo] && (
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${STATUS_ADITIVO[selected.status as StatusAditivo].cls}`}>
                      {STATUS_ADITIVO[selected.status as StatusAditivo].icone} {STATUS_ADITIVO[selected.status as StatusAditivo].label}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 rounded-xl p-5">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Informações Gerais</h3>
                  <div className="space-y-2.5">
                    <Row label="Tipo" value={TIPOS_ADITIVO.find(t => t.tipo === selected.tipo_aditivo)?.label ?? selected.tipo_aditivo} />
                    <Row label="Data do Aditivo" value={selected.data_aditivo ? new Date(selected.data_aditivo + 'T00:00:00').toLocaleDateString('pt-BR') : '—'} />
                    <Row label="Número" value={selected.numero_aditivo ?? '—'} />
                    <Row label="Status" value={STATUS_ADITIVO[selected.status as StatusAditivo]?.label ?? selected.status} />
                    <Row label="Descrição" value={selected.descricao ?? '—'} />
                  </div>
                </div>

                <div className="bg-gray-50 rounded-xl p-5">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Alterações Contratuais</h3>
                  <div className="space-y-2.5">
                    {selected.novo_valor_aluguel != null && (
                      <Row label="Novo Valor do Aluguel" value={new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(selected.novo_valor_aluguel)} mono />
                    )}
                    {(selected.novo_banco || selected.nova_agencia || selected.nova_conta || selected.novo_tipo_conta) && (
                      <>
                        <Row label="Novo Banco" value={selected.novo_banco ?? '—'} />
                        <Row label="Nova Agência" value={selected.nova_agencia ?? '—'} />
                        <Row label="Nova Conta" value={selected.nova_conta ?? '—'} />
                        <Row label="Tipo de Conta" value={selected.novo_tipo_conta ?? '—'} />
                      </>
                    )}
                    {selected.novo_endereco && (
                      <Row label="Novo Endereço" value={selected.novo_endereco} />
                    )}
                    {selected.novo_cnpj && (
                      <Row label="Novo CNPJ" value={selected.novo_cnpj} mono />
                    )}
                  </div>
                </div>
              </div>

              {mostraTestemunhas && (selected.testemunha1_nome || selected.testemunha2_nome) && (
                <div className="mt-6 bg-gray-50 rounded-xl p-5">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Testemunhas</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selected.testemunha1_nome && (
                      <div>
                        <p className="text-xs text-gray-400">Testemunha 1</p>
                        <p className="text-sm text-gray-800 font-medium">{selected.testemunha1_nome}</p>
                        <p className="text-xs text-gray-500 font-mono">{selected.testemunha1_cpf}</p>
                      </div>
                    )}
                    {selected.testemunha2_nome && (
                      <div>
                        <p className="text-xs text-gray-400">Testemunha 2</p>
                        <p className="text-sm text-gray-800 font-medium">{selected.testemunha2_nome}</p>
                        <p className="text-xs text-gray-500 font-mono">{selected.testemunha2_cpf}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="mt-6 flex items-center gap-3">
                <button
                  onClick={() => handleEditar(selected)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-verde text-white rounded-xl text-sm font-semibold hover:bg-verde-medio transition"
                >
                  <Save size={15} /> Editar
                </button>
                <button
                  onClick={() => handleExcluir(selected.id)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition"
                >
                  <Trash2 size={15} /> Excluir
                </button>
                <button
                  onClick={() => setSelected(null)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200 transition"
                >
                  Fechar
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center text-gray-400 min-h-[400px] flex items-center justify-center">
              <div>
                <FileText size={40} className="mx-auto mb-3 opacity-10" />
                <p className="text-sm">Selecione um aditivo para visualizar os detalhes.</p>
              </div>
            </div>
          )}
        </main>
      </div>

      {formAberto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-gray-50 border border-gray-200 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between bg-verde px-7 py-5 text-white rounded-t-2xl">
              <h2 className="font-semibold text-[16px] flex items-center gap-2">
                <FileText size={18} />
                {editando ? 'Editar Aditivo' : 'Novo Aditivo'}
              </h2>
              <button onClick={() => { setFormAberto(false); setEditando(null) }} className="p-1.5 hover:bg-verde-medio/20 rounded-lg transition">
                <X size={18} />
              </button>
            </div>

            <div className="p-7 space-y-6">
              <div className="grid grid-cols-2 gap-5">
                <div className="col-span-2 flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Contrato</label>
                  <select
                    value={form.contrato_id}
                    onChange={(e) => s('contrato_id', e.target.value)}
                    className={ic}
                    disabled={!!editando}
                  >
                    <option value="">Selecione um contrato…</option>
                    {contratos.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.numero} — {c.locador_nome}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Tipo de Aditivo</label>
                  <select
                    value={form.tipo_aditivo}
                    onChange={(e) => s('tipo_aditivo', e.target.value)}
                    className={ic}
                    disabled={!!editando}
                  >
                    <option value="">Selecione um tipo…</option>
                    {TIPOS_ADITIVO.map((t) => (
                      <option key={t.tipo} value={t.tipo}>
                        {t.icone} {t.label}
                      </option>
                    ))}
                  </select>
                  {form.tipo_aditivo && (
                    <p className="text-[12px] text-gray-500 mt-1">
                      {TIPOS_ADITIVO.find(t => t.tipo === form.tipo_aditivo)?.descricao}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Data do Aditivo</label>
                  <input type="date" value={form.data_aditivo} onChange={(e) => s('data_aditivo', e.target.value)} className={ic} />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Número do Aditivo</label>
                  <select value={form.numero_aditivo} onChange={(e) => s('numero_aditivo', e.target.value)} className={ic}>
                    <option value="">Selecione…</option>
                    {['1º Aditivo', '2º Aditivo', '3º Aditivo', '4º Aditivo', '5º Aditivo', '6º Aditivo', '7º Aditivo'].map(n => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Status</label>
                  <select value={form.status} onChange={(e) => s('status', e.target.value)} className={ic}>
                    {Object.entries(STATUS_ADITIVO).map(([key, cfg]) => (
                      <option key={key} value={key}>{cfg.icone} {cfg.label}</option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2 flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Descrição</label>
                  <textarea rows={3} value={form.descricao} onChange={(e) => s('descricao', e.target.value)} placeholder="Descrição do aditivo..." className={`${ic} resize-none`} />
                </div>

                {mostraCamposValor && (
                  <div className="col-span-2 flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Novo Valor do Aluguel</label>
                    <input
                      type="number"
                      value={form.novo_valor_aluguel}
                      onChange={(e) => s('novo_valor_aluguel', e.target.value)}
                      placeholder="0,00"
                      className={ic}
                    />
                  </div>
                )}

                {mostraCamposBanco && (
                  <>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Novo Banco</label>
                      <input value={form.novo_banco} onChange={(e) => s('novo_banco', e.target.value)} placeholder="Nome do banco" className={ic} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Nova Agência</label>
                      <input value={form.nova_agencia} onChange={(e) => s('nova_agencia', e.target.value)} placeholder="Agência" className={ic} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Nova Conta</label>
                      <input value={form.nova_conta} onChange={(e) => s('nova_conta', e.target.value)} placeholder="Número da conta" className={ic} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Tipo de Conta</label>
                      <select value={form.novo_tipo_conta} onChange={(e) => s('novo_tipo_conta', e.target.value)} className={ic}>
                        <option value="">Selecione…</option>
                        <option value="CORRENTE">Corrente</option>
                        <option value="POUPANCA">Poupança</option>
                      </select>
                    </div>
                  </>
                )}

                {mostraCamposEndereco && (
                  <div className="md:col-span-2 bg-gray-50 rounded-xl p-5 border border-gray-100">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Novo Endereço do Objeto de Locação</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">CEP</label>
                        <input value={form.endereco_cep} onChange={(e) => s('endereco_cep', e.target.value)} placeholder="00000-000" className={ic} />
                      </div>
                      <div className="md:col-span-2 flex flex-col gap-1.5">
                        <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Logradouro</label>
                        <input value={form.endereco_logradouro} onChange={(e) => s('endereco_logradouro', e.target.value)} placeholder="Rua, Avenida..." className={ic} />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Número</label>
                        <input value={form.endereco_numero} onChange={(e) => s('endereco_numero', e.target.value)} placeholder="Número" className={ic} />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Complemento</label>
                        <input value={form.endereco_complemento} onChange={(e) => s('endereco_complemento', e.target.value)} placeholder="Complemento" className={ic} />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Bairro</label>
                        <input value={form.endereco_bairro} onChange={(e) => s('endereco_bairro', e.target.value)} placeholder="Bairro" className={ic} />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Município</label>
                        <input value={form.endereco_municipio} onChange={(e) => s('endereco_municipio', e.target.value)} placeholder="Município" className={ic} />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Estado</label>
                        <select value={form.endereco_estado} onChange={(e) => s('endereco_estado', e.target.value)} className={ic}>
                          <option value="">Selecione…</option>
                          {['AC','AL','AM','AP','BA','CE','DF','ES','GO','MA','MG','MS','MT','PA','PB','PE','PI','PR','RJ','RN','RO','RR','RS','SC','SE','SP','TO'].map((u) => (
                            <option key={u} value={u}>{u}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {mostraCamposCnpj && (
                  <div className="md:col-span-2 bg-gray-50 rounded-xl p-5 border border-gray-100">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Dados da Incorporação</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">CNPJ Atual</label>
                        <input value={form.cnpj_atual} onChange={(e) => s('cnpj_atual', e.target.value)} placeholder="00.000.000/0000-00" className={ic} />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Novo CNPJ</label>
                        <input value={form.novo_cnpj} onChange={(e) => s('novo_cnpj', e.target.value)} placeholder="00.000.000/0000-00" className={ic} />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Razão Social Atual</label>
                        <input value={form.razao_social_atual} onChange={(e) => s('razao_social_atual', e.target.value)} placeholder="Razão social atual" className={ic} />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Nova Razão Social</label>
                        <input value={form.razao_social_nova} onChange={(e) => s('razao_social_nova', e.target.value)} placeholder="Nova razão social" className={ic} />
                      </div>
                      <div className="md:col-span-2 flex flex-col gap-1.5">
                        <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Dados da Incorporação</label>
                        <textarea rows={4} value={form.dados_incorporacao} onChange={(e) => s('dados_incorporacao', e.target.value)} placeholder="Detalhes da incorporação..." className={`${ic} resize-none`} />
                      </div>
                    </div>
                  </div>
                )}

                {mostraTestemunhas && (
                  <>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Testemunha 1 — Nome</label>
                      <input value={form.testemunha1_nome} onChange={(e) => s('testemunha1_nome', e.target.value)} placeholder="Nome completo" className={ic} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Testemunha 1 — CPF</label>
                      <input value={form.testemunha1_cpf} onChange={(e) => s('testemunha1_cpf', e.target.value)} placeholder="000.000.000-00" className={ic} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Testemunha 2 — Nome</label>
                      <input value={form.testemunha2_nome} onChange={(e) => s('testemunha2_nome', e.target.value)} placeholder="Nome completo" className={ic} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Testemunha 2 — CPF</label>
                      <input value={form.testemunha2_cpf} onChange={(e) => s('testemunha2_cpf', e.target.value)} placeholder="000.000.000-00" className={ic} />
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 p-5 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
              <button onClick={() => { setFormAberto(false); setEditando(null); setForm(emptyForm) }} className="px-5 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200 transition">Cancelar</button>
              <button
                onClick={handleSave}
                disabled={saving || !form.contrato_id || !form.tipo_aditivo || !form.data_aditivo}
                className="px-5 py-2.5 bg-verde text-white rounded-xl text-sm font-semibold hover:bg-verde-medio transition disabled:opacity-50 flex items-center gap-2"
              >
                {saving && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                <Save size={15} /> {editando ? 'Atualizar' : 'Criar'} Aditivo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Row({ label, value, mono, bold }: { label: string; value: string | null | undefined; mono?: boolean; bold?: boolean }) {
  if (value === null || value === undefined || value === '') return null
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">{label}</span>
      <span className={`text-sm text-gray-800 ${bold ? 'font-semibold' : ''} ${mono ? 'font-mono' : ''}`}>{value}</span>
    </div>
  )
}
