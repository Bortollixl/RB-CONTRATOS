'use client'
import { useState, useEffect } from 'react'
import { CreditCard, Plus, Search, QrCode, FileText, X, RefreshCw, CheckCircle2 } from 'lucide-react'
import { useContratos, usePagamentos, pagamentoStatus } from '@/hooks'
import { formatMoney, formatDate } from '@/lib/utils/formatters'

const FILTROS = [
  { v: '', l: 'Todos' },
  { v: 'PENDING', l: 'Pendentes' },
  { v: 'OVERDUE', l: 'Vencidos' },
  { v: 'RECEIVED', l: 'Recebidos' },
  { v: 'CANCELLED', l: 'Cancelados' },
]

function ModalGerar({ onClose, onCriado }: any) {
  const { contratos, loading } = useContratos({})
  const [contratoId, setContratoId] = useState('')
  const [vencimento, setVencimento] = useState('')
  const [valor, setValor] = useState('')
  const [saving, setSaving] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [ok, setOk] = useState(false)

  const selecionado = contratos.find(c => c.id === contratoId)

  const gerar = async () => {
    setErro(null); setSaving(true)
    const res = await fetch('/api/pagamentos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contrato_id: contratoId, vencimento, valor: valor || undefined, descricao: undefined }),
    }).then(r => r.json())
    setSaving(false)
    if (res.error) { setErro(res.error); return }
    setOk(true)
    setTimeout(() => { onCriado(); onClose() }, 800)
  }

  return (
    <div className="fixed inset-0 z-[100] bg-black/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="px-7 py-5 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2"><CreditCard size={18} className="text-verde"/> Gerar Cobrança de Aluguel</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X size={18}/></button>
        </div>
        <div className="p-7 space-y-4">
          {ok ? (
            <div className="flex items-center gap-3 text-green-700 bg-green-50 border border-green-200 rounded-xl p-4"><CheckCircle2 size={20}/> Cobrança gerada com sucesso!</div>
          ) : (
            <>
              {erro && <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">{erro}</div>}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Contrato / Locador</label>
                <select value={contratoId} onChange={e => { const c = contratos.find(x => x.id === e.target.value); setContratoId(e.target.value); setValor(c?.valor_aluguel ?? '') }} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 bg-white" disabled={loading}>
                  <option value="">Selecione um contrato ativo…</option>
                  {contratos.filter(c => c.status === 'ativo').map(c => (
                    <option key={c.id} value={c.id}>{c.numero} — {c.locador_nome} ({formatMoney(Number(c.valor_aluguel))})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Vencimento</label>
                  <input type="date" value={vencimento} onChange={e => setVencimento(e.target.value)} className="border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 bg-white"/>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Valor (R$)</label>
                  <input type="number" step="0.01" value={valor} onChange={e => setValor(e.target.value)} className="border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 bg-white"/>
                </div>
              </div>
              <p className="text-xs text-gray-400">Sero gerados um <b>boleto</b> e um <b>PIX</b> para o locador no Asaas (ambiente sandbox).</p>
              <div className="flex justify-end gap-3 pt-2">
                <button onClick={onClose} className="px-5 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200">Cancelar</button>
                <button onClick={gerar} disabled={saving || !contratoId || !vencimento} className="px-5 py-2.5 bg-verde text-white rounded-xl text-sm font-semibold hover:bg-verde-medio transition disabled:opacity-50 flex items-center gap-2">
                  {saving && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>}
                  Gerar Cobrança
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function PagamentoRow({ p, onAtualizar }: any) {
  const [open, setOpen] = useState(false)
  const st = pagamentoStatus(p.status)
  return (
    <div className="border-b border-gray-50 last:border-0">
      <button onClick={() => setOpen(!open)} className="w-full px-5 py-4 flex items-center gap-4 hover:bg-gray-50/60 transition text-left">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-900">{p.contrato_numero}</span>
            <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${st.cls}`}>{st.label}</span>
            <span className="text-[10px] px-2 py-0.5 bg-gray-100 text-gray-500 rounded font-mono">{p.tipo_cobranca}</span>
          </div>
          <p className="text-xs text-gray-400 truncate mt-0.5">{p.locador_nome} • {p.imovel_endereco}{p.imovel_municipio ? `, ${p.imovel_municipio}` : ''}</p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-sm font-bold text-verde font-mono">{formatMoney(Number(p.valor))}</p>
          <p className="text-xs text-gray-400">venc. {formatDate(p.vencimento)}</p>
        </div>
      </button>
      {open && (
        <div className="px-5 pb-5 pt-0 flex flex-col gap-3 bg-gray-50/40">
          <div className="flex items-center gap-3 text-xs">
            <span className="px-2 py-1 bg-verde-suave text-verde rounded font-semibold">{p.empresa_curto}</span>
            {p.descricao && <span className="text-gray-500">{p.descricao}</span>}
          </div>
          <div className="flex flex-wrap gap-3">
            {p.invoice_url && (
              <a href={p.invoice_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 transition">
                <FileText size={15} className="text-ouro"/> Ver Boleto
              </a>
            )}
            {p.pix_payload && (
              <button onClick={() => navigator.clipboard?.writeText(p.pix_payload)} className="inline-flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 transition">
                <QrCode size={15} className="text-verde"/> Copiar PIX (copia e cola)
              </button>
            )}
            <button onClick={onAtualizar} className="inline-flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 transition">
              <RefreshCw size={15} className="text-gray-500"/> Atualizar status
            </button>
          </div>
          {p.pix_payload && (
            <div className="bg-white border border-gray-200 rounded-xl p-3">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">PIX Copia e Cola</p>
              <p className="text-[11px] font-mono text-gray-700 break-all select-all">{p.pix_payload}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function PagamentosPage() {
  const [filtro, setFiltro] = useState('')
  const [busca, setBusca] = useState('')
  const [modal, setModal] = useState(false)
  const { pagamentos, loading, refetch } = usePagamentos(filtro || undefined)

  const filtrados = busca.trim()
    ? pagamentos.filter(p => [p.locador_nome, p.contrato_numero, p.imovel_endereco].some(v => String(v ?? '').toLowerCase().includes(busca.toLowerCase())))
    : pagamentos

  return (
    <div className="p-10">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="font-serif text-4xl text-gray-900">Pagamentos</h1>
          <p className="text-sm text-gray-400 mt-1">Cobranças de aluguel via Asaas (boleto / PIX)</p>
        </div>
        <button onClick={() => setModal(true)} className="inline-flex items-center gap-2 bg-verde text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-verde-medio transition shadow-sm">
          <Plus size={16}/> Gerar Cobrança
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-7 py-5 flex items-center justify-between border-b border-gray-100 gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            {FILTROS.map(f => (
              <button key={f.v} onClick={() => setFiltro(f.v)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${filtro === f.v ? 'bg-verde text-white' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}>{f.l}</button>
            ))}
          </div>
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 w-72">
            <Search size={14} className="text-gray-400 shrink-0"/>
            <input type="text" placeholder="Buscar locador, contrato..." value={busca} onChange={e => setBusca(e.target.value)} className="bg-transparent text-sm outline-none w-full placeholder:text-gray-400"/>
          </div>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-10 text-center text-gray-400 text-sm">Carregando pagamentos…</div>
          ) : filtrados.length === 0 ? (
            <div className="p-12 text-center text-gray-400 text-sm">Nenhuma cobrança encontrada. Clique em <b>Gerar Cobrança</b> para criar a primeira.</div>
          ) : (
            filtrados.map(p => <PagamentoRow key={p.id} p={p} onAtualizar={refetch}/>)
          )}
        </div>
      </div>

      {modal && <ModalGerar onClose={() => setModal(false)} onCriado={refetch}/>}
    </div>
  )
}
