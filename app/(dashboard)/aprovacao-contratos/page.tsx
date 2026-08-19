'use client'
import { useState, useEffect, useMemo } from 'react'
import { useContratos } from '@/hooks'
import { usePermissions } from '@/hooks/usePermissions'
import { CheckCircle, XCircle, Eye, Printer, FileText, Search, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { formatMoney, formatDate, formatDocumento } from '@/lib/utils/formatters'
import { notifyContractApproved, notifyContractRejected } from '@/lib/notifications/trigger'

const SL: Record<string, string> = {
  ativo: 'bg-green-100 text-green-700',
  encerrado: 'bg-red-100 text-red-700',
  pendente_revisao: 'bg-yellow-100 text-yellow-700',
  pendente_renovacao: 'bg-blue-100 text-blue-700',
  rascunho: 'bg-gray-100 text-gray-500',
}
const SN: Record<string, string> = {
  ativo: 'Ativo',
  encerrado: 'Encerrado',
  pendente_revisao: 'Pendente',
  pendente_renovacao: 'Renovação',
  rascunho: 'Rascunho',
}

const DEBOUNCE_MS = 350

export default function AprovarContratosPage() {
  const { canApproveContracts, loading: permLoading } = usePermissions()
  const [search, setSearch] = useState('')
  const [searchDeb, setSearchDeb] = useState('')
  const [aprovingId, setAprovingId] = useState<string | null>(null)
  const [reprovingId, setReprovingId] = useState<string | null>(null)
  const [motivo, setMotivo] = useState('')
  const [showMotivoId, setShowMotivoId] = useState<string | null>(null)

  useEffect(() => {
    const id = setTimeout(() => setSearchDeb(search), DEBOUNCE_MS)
    return () => clearTimeout(id)
  }, [search])

  const { contratos, loading, status: rtStatus, events } = useContratos({ status: 'pendente_revisao', search: searchDeb })
  const filtered = useMemo(
    () => contratos,
    [contratos],
  )

  const handleAprovar = async (id: string) => {
    setAprovingId(id)
    try {
      const sb = (await import('@/lib/supabase/client')).createClient()
      const { error } = await sb.from('contratos').update({ status: 'ativo' }).eq('id', id)
      if (error) throw error
      const c = contratos.find(x => x.id === id)
      if (c) {
        const { data: { user } } = await sb.auth.getUser()
        if (user) await notifyContractApproved(c.criado_por || '', c.numero, id, user.email || 'Aprovador')
      }
      alert('Contrato aprovado com sucesso!')
    } catch {
      alert('Erro ao aprovar contrato.')
    } finally {
      setAprovingId(null)
    }
  }

  const handleReprovar = async () => {
    if (!showMotivoId || !motivo.trim()) return
    setReprovingId(showMotivoId)
    try {
      const sb = (await import('@/lib/supabase/client')).createClient()
      const { error } = await sb.from('contratos').update({ status: 'cancelado' }).eq('id', showMotivoId)
      if (error) throw error
      const c = contratos.find(x => x.id === showMotivoId)
      if (c) {
        const { data: { user } } = await sb.auth.getUser()
        if (user) await notifyContractRejected(c.criado_por || '', c.numero, showMotivoId, motivo)
      }
      alert('Contrato reprovado.')
      setShowMotivoId(null)
      setMotivo('')
    } catch {
      alert('Erro ao reprovar contrato.')
    } finally {
      setReprovingId(null)
    }
  }

  if (!canApproveContracts && !permLoading) {
    return (
      <div className="p-10">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-red-600 shrink-0">
            <span className="text-lg">🔒</span>
          </div>
          <div>
            <h3 className="text-base font-bold text-red-900">Acesso negado</h3>
            <p className="text-sm text-red-700 mt-1">Você não tem permissão para aprovar contratos.</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-10">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-400 mb-3"><a href="/dashboard" className="hover:text-verde">Dashboard</a><span>/</span><span className="text-gray-700 font-medium">Aprovar Contratos</span></div>
            <h1 className="font-serif text-4xl text-gray-900">Aprovar Contratos</h1>
            <p className="text-sm text-gray-400 mt-1">Contratos pendentes de aprovação</p>
          </div>
          <img src="/images/logogrupo.png" alt="Grupo RB" className="h-[35px] w-auto object-contain" />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-7 py-5 border-b border-gray-100 flex items-center justify-between flex-wrap gap-4">
          <span className="text-[15px] font-semibold text-gray-900">Contratos Pendentes</span>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 w-64">
              <Search size={14} className="text-gray-400 shrink-0" />
              <input
                type="text"
                placeholder="Buscar contrato, locador, imóvel..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="bg-transparent text-sm outline-none w-full placeholder:text-gray-400"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-gray-400 text-sm">Carregando contratos…</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-gray-400 text-sm">Nenhum contrato pendente de aprovação.</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {['Nº Contrato', 'Locador', 'Imóvel', 'Empresa / C.C.', 'Período', 'Valor', 'Status', 'Ações'].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-[11px] font-bold text-gray-400 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.id} className="border-b border-gray-50 hover:bg-verde-suave/30 transition">
                    <td className="px-5 py-4">
                      <Link href={`/contratos/${c.id}`} className="font-semibold text-sm text-gray-900 hover:text-verde transition">{c.numero}</Link>
                      <p className="text-xs text-gray-400 mt-0.5 font-mono">{c.numero_contrato}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-sm max-w-[160px] truncate">{c.locador_nome}</p>
                      <p className="text-xs text-gray-400 font-mono">{formatDocumento(c.locador_cpf_cnpj)}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm text-gray-700 max-w-[180px] truncate">{c.imovel_endereco}</p>
                      <p className="text-xs text-gray-400">{c.imovel_municipio}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className="px-2 py-0.5 bg-verde-suave text-verde text-[11px] font-semibold rounded">{c.empresa_curto}</span>
                      <p className="text-xs text-gray-400 mt-1">{c.fazenda_nome}{c.centro_custo && <span className="ml-1 text-verde font-mono">• C.C: {c.centro_custo}</span>}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm text-gray-700">{formatDate(c.data_inicio)} → {formatDate(c.data_termino)}</p>
                      <p className="text-xs text-gray-400">{c.periodo_meses} meses</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-bold text-verde font-mono text-sm">{formatMoney(Number(c.valor_aluguel))}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${SL[c.status] ?? 'bg-gray-100 text-gray-500'}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />{SN[c.status] ?? c.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Link href={`/contratos/${c.id}`} className="p-1.5 rounded-lg text-gray-400 hover:text-verde hover:bg-verde-suave transition" title="Ver detalhes"><Eye size={15}/></Link>
                        <button onClick={() => handleAprovar(c.id)} disabled={aprovingId === c.id} className="p-1.5 rounded-lg text-green-600 hover:bg-green-50 transition disabled:opacity-50" title="Aprovar">
                          {aprovingId === c.id ? <Loader2 size={15} className="animate-spin"/> : <CheckCircle size={15}/>}
                        </button>
                        <button onClick={() => { setShowMotivoId(c.id); setMotivo('') }} disabled={reprovingId === c.id} className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition disabled:opacity-50" title="Reprovar">
                          {reprovingId === c.id ? <Loader2 size={15} className="animate-spin"/> : <XCircle size={15}/>}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showMotivoId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <h3 className="text-base font-bold text-gray-900 mb-4">Motivo da Reprovação</h3>
            <textarea value={motivo} onChange={e => setMotivo(e.target.value)} placeholder="Descreva o motivo da reprovação..." rows={4} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition" />
            <div className="flex items-center justify-end gap-3 mt-4">
              <button onClick={() => { setShowMotivoId(null); setMotivo('') }} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-200 transition">Cancelar</button>
              <button onClick={handleReprovar} disabled={reprovingId === showMotivoId || !motivo.trim()} className="px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition disabled:opacity-50 flex items-center gap-2">
                {reprovingId === showMotivoId && <Loader2 size={14} className="animate-spin"/>}
                Reprovar Contrato
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
