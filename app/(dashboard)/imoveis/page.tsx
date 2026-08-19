'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Search, Plus, Home, MapPin, Edit2, ExternalLink } from 'lucide-react'
import { formatMoney } from '@/lib/utils/formatters'
import Link from 'next/link'
const ic = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition bg-white"
const SL: Record<string,string> = { ativo:'bg-green-100 text-green-700',encerrado:'bg-red-100 text-red-700',pendente_revisao:'bg-yellow-100 text-yellow-700',pendente_renovacao:'bg-blue-100 text-blue-700' }
const ufs = ['AC','AL','AM','AP','BA','CE','DF','ES','GO','MA','MG','MS','MT','PA','PB','PE','PI','PR','RJ','RN','RO','RR','RS','SC','SE','SP','TO']
export default function ImoveisPage() {
  const [imoveis, setImoveis] = useState<any[]>([])
  const [locadores, setLocadores] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ locador_id:'',endereco:'',numero:'',complemento:'',cep:'',municipio:'',estado:'SP' })
  const s = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }))
  const fetchAll = async () => {
    const sb = createClient()
    const [{ data: imvs }, { data: locs }] = await Promise.all([
      sb.from('imoveis').select('*, locadores(nome), contratos(numero, status, valor_aluguel)').eq('ativo', true).order('municipio'),
      sb.from('locadores').select('id, nome').eq('ativo', true).order('nome'),
    ])
    setImoveis((imvs as any[])?.map(i => ({ ...i, locador_nome: i.locadores?.nome, contrato_numero: i.contratos?.[0]?.numero, contrato_status: i.contratos?.[0]?.status, valor_aluguel: i.contratos?.[0]?.valor_aluguel })) ?? [])
    setLocadores(locs ?? []); setLoading(false)
  }
  useEffect(() => { fetchAll() }, [])
  const filtered = imoveis.filter(i => i.endereco?.toLowerCase().includes(search.toLowerCase()) || i.municipio?.toLowerCase().includes(search.toLowerCase()) || i.locador_nome?.toLowerCase().includes(search.toLowerCase()))
  const handleSave = async () => {
    setSaving(true)
    await createClient().from('imoveis').insert(form)
    await fetchAll(); setShowModal(false); setSaving(false)
    setForm({ locador_id:'',endereco:'',numero:'',complemento:'',cep:'',municipio:'',estado:'SP' })
  }
  return (
    <div className="p-10">
      <div className="flex items-end justify-between mb-8">
        <div><h1 className="font-serif text-4xl text-gray-900">Imóveis</h1><p className="text-sm text-gray-400 mt-1">{imoveis.length} imóvel(eis) cadastrado(s)</p></div>
        <button onClick={() => setShowModal(true)} className="inline-flex items-center gap-2 bg-verde text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-verde-medio transition shadow-sm"><Plus size={16}/> Cadastrar Imóvel</button>
      </div>
      <div className="flex gap-3 mb-6">
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2.5 w-80 shadow-sm">
          <Search size={15} className="text-gray-400"/>
          <input type="text" placeholder="Endereço, cidade, locador..." value={search} onChange={e=>setSearch(e.target.value)} className="bg-transparent text-sm outline-none w-full placeholder:text-gray-400"/>
        </div>
      </div>
      {loading ? <div className="grid grid-cols-3 gap-5">{[...Array(6)].map((_,i)=><div key={i} className="bg-white rounded-2xl h-44 animate-pulse border border-gray-100"/>)}</div>
      : filtered.length===0 ? <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center text-gray-400"><Home size={40} className="mx-auto mb-3 opacity-30"/><p className="text-sm">Nenhum imóvel encontrado.</p></div>
      : (
        <div className="grid grid-cols-3 gap-5">
          {filtered.map(i=>(
            <div key={i.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md hover:-translate-y-0.5 transition-all group">
              <div className="flex items-start justify-between mb-4">
                <div className="w-11 h-11 rounded-xl bg-verde-suave flex items-center justify-center"><Home size={20} className="text-verde"/></div>
                {i.contrato_status&&<span className={`text-[10px] font-bold px-2 py-1 rounded-full ${SL[i.contrato_status]||'bg-gray-100 text-gray-500'}`}>{i.contrato_status==='ativo'?'Locado':i.contrato_status}</span>}
              </div>
              <p className="font-bold text-gray-900 text-[15px] leading-snug mb-0.5">{i.endereco}{i.numero?`, ${i.numero}`:''}</p>
              {i.complemento&&<p className="text-xs text-gray-400 mb-0.5">{i.complemento}</p>}
              <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-3"><MapPin size={11} className="text-gray-300"/>{i.municipio} — {i.estado} • CEP {i.cep}</div>
              <div className="mt-3 pt-3 border-t border-gray-50 flex flex-col gap-1.5">
                {i.locador_nome&&<p className="text-xs text-gray-500"><span className="font-semibold text-gray-700">Locador:</span> {i.locador_nome}</p>}
                {i.contrato_numero&&<div className="flex items-center justify-between"><p className="text-xs text-gray-500"><span className="font-semibold text-gray-700">Contrato:</span> {i.contrato_numero}</p>{i.valor_aluguel&&<p className="text-xs font-bold text-verde font-mono">{formatMoney(Number(i.valor_aluguel))}</p>}</div>}
              </div>
              <div className="mt-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                {i.contrato_numero&&<Link href="/contratos" className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-verde-suave text-verde rounded-xl text-xs font-semibold hover:bg-verde hover:text-white transition"><ExternalLink size={12}/> Ver Contrato</Link>}
                <button className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-gray-100 text-gray-600 rounded-xl text-xs font-semibold hover:bg-gray-200 transition"><Edit2 size={12}/> Editar</button>
              </div>
            </div>
          ))}
        </div>
      )}
      {showModal&&(
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6" onClick={e=>{if(e.target===e.currentTarget)setShowModal(false)}}>
          <div className="bg-white rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl">
            <div className="bg-verde px-8 py-6 flex items-center justify-between"><h2 className="font-serif text-2xl text-white">Novo Imóvel</h2><button onClick={()=>setShowModal(false)} className="text-white/60 hover:text-white text-2xl">×</button></div>
            <div className="p-8">
              <div className="grid grid-cols-2 gap-5">
                <div className="col-span-2 flex flex-col gap-1.5"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Locador</label><select value={form.locador_id} onChange={e=>s('locador_id',e.target.value)} className={ic}><option value="">Selecione o locador...</option>{locadores.map(l=><option key={l.id} value={l.id}>{l.nome}</option>)}</select></div>
                {[{k:'endereco',l:'Endereço',sp:'col-span-2',ph:'Rua / Avenida / Rodovia'},{k:'numero',l:'Número',ph:'Nº'},{k:'complemento',l:'Complemento',ph:'Apto, Bloco...'},{k:'cep',l:'CEP',ph:'00000-000'},{k:'municipio',l:'Município',ph:'Cidade'}].map(({k,l,sp='',ph})=>(
                  <div key={k} className={`flex flex-col gap-1.5 ${sp}`}><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">{l}</label><input placeholder={ph} value={(form as any)[k]} onChange={e=>s(k,e.target.value)} className={ic}/></div>
                ))}
                <div className="flex flex-col gap-1.5"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">UF</label><select value={form.estado} onChange={e=>s('estado',e.target.value)} className={ic}>{ufs.map(u=><option key={u}>{u}</option>)}</select></div>
              </div>
            </div>
            <div className="px-8 py-5 border-t border-gray-100 flex justify-end gap-3">
              <button onClick={()=>setShowModal(false)} className="px-5 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium">Cancelar</button>
              <button onClick={handleSave} disabled={saving||!form.locador_id} className="px-5 py-2.5 bg-verde text-white rounded-xl text-sm font-semibold hover:bg-verde-medio transition disabled:opacity-50 flex items-center gap-2">
                {saving&&<span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>}Cadastrar Imóvel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
