'use client'
import { useState, useEffect, useMemo } from 'react'
import { useContratos } from '@/hooks'
import { usePermissions } from '@/hooks/usePermissions'
import { FilePlus, Search, Eye, Printer, FileText, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { formatMoney, formatDate, formatDocumento } from '@/lib/utils/formatters'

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

const FILTRO_STATUS = ['', 'ativo', 'encerrado', 'pendente_revisao', 'pendente_renovacao', 'rascunho']
const DEBOUNCE_MS = 350

const DOT: Record<string, string> = {
  live: 'bg-verde',
  connecting: 'bg-yellow-400',
  reconnecting: 'bg-yellow-400 animate-pulse',
  polling: 'bg-blue-400',
}
const LBL: Record<string, string> = {
  live: 'Ao vivo',
  connecting: 'Conectando…',
  reconnecting: 'Reconectando…',
  polling: 'Atualizando',
}

function vencimentoLabel(c: any) {
  const d = Number(c.dias_para_vencimento)
  if (!Number.isFinite(d) || d > 30) return null
  if (d <= 0) return { label: `Vencido há ${Math.abs(d)} dia${Math.abs(d) > 1 ? 's' : ''}`, cls: 'bg-red-100 text-red-700' }
  if (d <= 7) return { label: `Vence em ${d} dia${d > 1 ? 's' : ''}`, cls: 'bg-orange-100 text-orange-700' }
  return { label: `Vence em ${d} dias`, cls: 'bg-yellow-100 text-yellow-800' }
}

export default function ContratosPage() {
  const { canCreateContracts, loading: permLoading, isJosinei, isGabriel } = usePermissions()
  const [search, setSearch] = useState('')
  const [searchDeb, setSearchDeb] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  useEffect(() => {
    const id = setTimeout(() => setSearchDeb(search), DEBOUNCE_MS)
    return () => clearTimeout(id)
  }, [search])

  const { contratos, loading, status: rtStatus, events } = useContratos({ search: searchDeb })
  const filtered = useMemo(() => {
    const semPendente = contratos.filter(c => c.status !== 'pendente_revisao')
    return statusFilter ? semPendente.filter(c => c.status === statusFilter) : semPendente
  }, [contratos, statusFilter])

  const handleImprimir = (id: string) => {
    window.open(`/contratos/${id}`, '_blank')
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este contrato? Esta ação não pode ser desfeita.')) return
    setDeletingId(id)
    setDeleteError(null)
    try {
      const res = await fetch(`/api/contratos/${id}`, { method: 'DELETE' })
      const json = await res.json()
      if (!res.ok) {
        setDeleteError(json.error || 'Erro ao excluir contrato')
      }
    } catch {
      setDeleteError('Erro ao excluir contrato')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="p-10">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="font-serif text-4xl text-gray-900">Contratos</h1>
          <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
            {filtered.length} contrato{filtered.length !== 1 ? 's' : ''}
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 bg-gray-50 border border-gray-100 px-2.5 py-1 rounded-full">
              <span className={`w-2 h-2 rounded-full ${DOT[rtStatus] || 'bg-gray-300'}`} />
              {(LBL[rtStatus] || rtStatus)} · {events} evt
            </span>
          </p>
        </div>
        <div className="flex items-center gap-4">
          <img src="/images/logogrupo.png" alt="Grupo RB" className="h-[35px] w-auto object-contain" />
          {canCreateContracts && !permLoading && (
            <Link
              href="/contratos/novo"
              className="inline-flex items-center gap-2 bg-verde text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-verde-medio transition shadow-sm"
            >
              <FilePlus size={16} /> Novo Contrato
            </Link>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {deleteError && (
          <div className="px-7 py-3 bg-red-50 text-red-700 text-sm">{deleteError}</div>
        )}
        <div className="px-7 py-5 border-b border-gray-100 flex items-center justify-between flex-wrap gap-4">
          <span className="text-[15px] font-semibold text-gray-900">Todos os Contratos</span>
          <div className="flex items-center gap-3 flex-wrap">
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
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white outline-none"
            >
              <option value="">Todos os status</option>
              {FILTRO_STATUS.filter(v => v).map(v => (
                <option key={v} value={v}>
                  {SN[v] ?? v}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-gray-400 text-sm">Carregando contratos…</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-gray-400 text-sm">
              Nenhum contrato encontrado. <Link href="/contratos/novo" className="text-verde font-medium">Criar primeiro contrato</Link>.
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {['Nº Contrato', 'Locador', 'Imóvel', 'Empresa / C.C.', 'Período', 'Valor', 'Status', ''].map(h => (
                    <th
                      key={h}
                      className="px-5 py-3 text-left text-[11px] font-bold text-gray-400 uppercase tracking-wide"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => {
                  const venc = vencimentoLabel(c)
                  return (
                    <tr
                      key={c.id}
                      className={`border-b border-gray-50 hover:bg-verde-suave/30 transition ${
                        Number(c.dias_para_vencimento) <= 30 && Number(c.dias_para_vencimento) > -365
                          ? 'bg-yellow-50/40'
                          : ''
                      }`}
                    >
                      <td className="px-5 py-4">
                        <Link href={`/contratos/${c.id}`} className="font-semibold text-sm text-gray-900 hover:text-verde transition">
                          {c.numero}
                        </Link>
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
                        <span className="px-2 py-0.5 bg-verde-suave text-verde text-[11px] font-semibold rounded">
                          {c.empresa_curto}
                        </span>
                        <p className="text-xs text-gray-400 mt-1">
                          {c.fazenda_nome}
                          {c.centro_custo && (
                            <span className="ml-1 text-verde font-mono">• C.C: {c.centro_custo}</span>
                          )}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm text-gray-700">
                          {formatDate(c.data_inicio)} → {formatDate(c.data_termino)}
                        </p>
                        <p className="text-xs text-gray-400">{c.periodo_meses} meses</p>
                        {venc && (
                          <p
                            className={`text-[10px] font-semibold mt-0.5 px-1.5 py-0.5 rounded ${venc.cls}`}
                          >
                            {venc.label}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-bold text-verde font-mono text-sm">
                          {formatMoney(Number(c.valor_aluguel))}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                            SL[c.status] ?? 'bg-gray-100 text-gray-500'
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {SN[c.status] ?? c.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/contratos/${c.id}/documentos`}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-verde hover:bg-verde-suave transition"
                            title="Documentos"
                          >
                            <FileText size={15} />
                          </Link>
                          <Link
                            href={`/contratos/${c.id}`}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-verde hover:bg-verde-suave transition"
                            title="Ver detalhes"
                          >
                            <Eye size={15} />
                          </Link>
                          <button
                            onClick={() => handleImprimir(c.id)}
                            className="p-1.5 rounded-lg text-ouro hover:bg-yellow-50 transition"
                            title="Imprimir"
                          >
                            <Printer size={15} />
                          </button>
                          {isJosinei && (
                            <button
                              onClick={() => handleDelete(c.id)}
                              disabled={deletingId === c.id}
                              className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition disabled:opacity-50"
                              title="Excluir contrato"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
