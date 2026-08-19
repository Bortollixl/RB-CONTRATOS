'use client'
import { useState, useEffect, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Search, Plus, Users, UserPlus, Edit2, ChevronDown, ChevronUp, FileText, FileDown } from 'lucide-react'
const ic = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition bg-white"
const SITUACOES = ['NORMAL','AFASTADO','FERIAS','DESLIGADO']
const VINCULOS = ['FILHO','FILHA','ESPOSO','ESPOSA','PAI','MÃE','IRMÃO','IRMÃ','OUTRO']
function SitBadge({ s }: { s: string }) {
  const cls: Record<string,string> = { NORMAL:'bg-green-100 text-green-700',AFASTADO:'bg-yellow-100 text-yellow-700',FERIAS:'bg-blue-100 text-blue-700',DESLIGADO:'bg-red-100 text-red-700' }
  return <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${cls[s]||'bg-gray-100 text-gray-500'}`}><span className="w-1.5 h-1.5 rounded-full bg-current"/>{s}</span>
}
function Card({ m, onEdit, contratosMap, documentosMap, loadingDocs, onToggleDocs }: { m: any; onEdit: (m: any) => void; contratosMap: Record<string, any>; documentosMap: Record<string, any[]>; loadingDocs: Record<string, boolean>; onToggleDocs: (contratoId: string) => void }) {
  const [open, setOpen] = useState(false)
  const contratoId = m.contrato_id
  const contrato = contratoId ? contratosMap[contratoId] : null
  const docs = contratoId ? (documentosMap[contratoId] || []) : []

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-verde-suave flex items-center justify-center font-bold text-verde text-lg">{m.nome?.charAt(0)?.toUpperCase()}</div>
            <div><p className="font-bold text-gray-900 text-[15px]">{m.nome}</p><p className="text-xs text-gray-400">Mat: {m.matricula||'—'}</p></div>
          </div>
          <div className="flex items-center gap-2"><SitBadge s={m.situacao||'NORMAL'}/><button onClick={()=>onEdit(m)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-verde transition"><Edit2 size={14}/></button></div>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
          <span>{m.cargo||'—'}</span><span>{m.empresa_nome||m.filial||'—'}</span>
          <span>Entrada: {m.data_entrada?new Date(m.data_entrada).toLocaleDateString('pt-BR'):'—'}</span>
          <span>C.C: {m.centro_custo||'—'}</span>
        </div>
        {m.contrato_numero&&<p className="text-xs text-gray-400 mt-3 pt-3 border-t border-gray-50">Contrato: <span className="font-semibold text-verde">{m.contrato_numero}</span></p>}
      </div>
      {contrato && (
        <div className="border-t border-gray-100">
          <button onClick={()=>{onToggleDocs(contratoId); setOpen(o=>!o)}} className="w-full px-6 py-3 bg-gray-50 text-xs font-semibold text-gray-500 hover:bg-gray-100 transition flex items-center justify-between">
            <span>Contrato: {contrato.numero} • {contrato.locador_nome}</span>
            {open ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
          </button>
          {open && (
            <div className="px-6 pb-4 bg-gray-50 border-t border-gray-100">
              <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 mt-3">
                <div><span className="text-[10px] font-bold text-gray-400 uppercase">Locador</span><p>{contrato.locador_nome}</p></div>
                <div><span className="text-[10px] font-bold text-gray-400 uppercase">Empresa</span><p>{contrato.empresa_nome || '—'}</p></div>
                <div><span className="text-[10px] font-bold text-gray-400 uppercase">Período</span><p>{contrato.data_inicio ? new Date(contrato.data_inicio).toLocaleDateString('pt-BR') : '—'} → {contrato.data_termino ? new Date(contrato.data_termino).toLocaleDateString('pt-BR') : '—'}</p></div>
                <div><span className="text-[10px] font-bold text-gray-400 uppercase">Valor</span><p className="font-semibold text-verde">{contrato.valor_aluguel ? new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(Number(contrato.valor_aluguel)) : '—'}</p></div>
              </div>
              <div className="mt-4">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-2">Documentos</p>
                {loadingDocs[contratoId] ? (
                  <p className="text-xs text-gray-400">Carregando documentos...</p>
                ) : docs.length === 0 ? (
                  <p className="text-xs text-gray-400">Nenhum documento vinculado.</p>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    {docs.map((d: any) => (
                      <a key={d.id} href={`/contratos/${contratoId}/documentos`} className="text-xs text-verde font-semibold hover:underline flex items-center gap-2">
                        <span>{d.tipo_documento === 'CONTRATO' ? '📄' : d.tipo_documento === 'TERMO_RESPONSABILIDADE' ? '📃' : '📝'}</span>
                        <span className="truncate">{d.titulo || d.tipo_documento}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
      {(m.agregados?.length??0)>0&&(
        <><button onClick={()=>setOpen(o=>!o)} className="w-full px-6 py-3 bg-gray-50 border-t border-gray-100 text-xs font-semibold text-gray-500 hover:bg-gray-100 transition flex items-center justify-between">
          <span>{m.agregados.length} agregado{m.agregados.length!==1?'s':''}</span>{open?<ChevronUp size={14}/>:<ChevronDown size={14}/>}
        </button>
        {open&&<div className="px-6 pb-4 bg-gray-50 border-t border-gray-100 flex flex-col gap-2">
          {m.agregados.map((a: any)=>(
            <div key={a.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
              <div><p className="text-xs font-semibold text-gray-700">{a.nome_completo}</p><p className="text-[10px] text-gray-400">{a.vinculo}{a.idade?` • ${a.idade} anos`:''}</p></div>
              {!a.data_saida?<span className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Presente</span>:<span className="text-[10px] font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded-full">Saiu</span>}
            </div>
          ))}
        </div>}</>
      )}
    </div>
  )
}
export default function MoradoresPage() {
  const [moradores, setMoradores] = useState<any[]>([])
  const [contratos, setContratos] = useState<any[]>([])
  const [empresas, setEmpresas] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editando, setEditando] = useState<any>(null)
  const [saving, setSaving] = useState(false)
  const [agregados, setAgregados] = useState<any[]>([])
  const [documentosMap, setDocumentosMap] = useState<Record<string, any[]>>({})
  const [loadingDocs, setLoadingDocs] = useState<Record<string, boolean>>({})
  const [form, setForm] = useState({ contrato_id:'',empresa_id:'',filial:'',matricula:'',nome:'',rg:'',cargo:'',centro_custo:'',admissao:'',situacao:'NORMAL',data_entrada:'' })
  const s = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }))
  const fetchAll = async () => {
    const sb = createClient()
    const [{ data: mors }, { data: cts }, { data: emps }] = await Promise.all([
      sb.from('moradores').select('*, moradores_agregados(*), contratos(numero)').order('nome'),
      sb.from('v_contratos_completo').select('id,numero,locador_nome').in('status',['ativo','pendente_revisao']),
      sb.from('empresas').select('id,nome,nome_curto').eq('ativo',true).order('nome'),
    ])
    const moradoresComContrato = (mors as any[])?.map(m=>({...m,agregados:m.moradores_agregados,contrato_numero:m.contratos?.numero}))??[]
    setMoradores(moradoresComContrato)
    setContratos(cts??[]); setEmpresas(emps??[]); setLoading(false)
  }

  const fetchDocumentos = async (contratoId: string) => {
    if (!contratoId) return
    setLoadingDocs(prev => ({ ...prev, [contratoId]: true }))
    try {
      const sb = createClient()
      const { data } = await sb
        .from('documentos')
        .select('id,titulo,tipo_documento,arquivo_pdf,arquivo_docx')
        .eq('contrato_id', contratoId)
      setDocumentosMap(prev => ({ ...prev, [contratoId]: data || [] }))
    } catch {
      setDocumentosMap(prev => ({ ...prev, [contratoId]: [] }))
    } finally {
      setLoadingDocs(prev => ({ ...prev, [contratoId]: false }))
    }
  }
  useEffect(()=>{fetchAll()},[])
  const filtered = moradores.filter(m => m.nome?.toLowerCase().includes(search.toLowerCase()) || m.matricula?.includes(search) || m.cargo?.toLowerCase().includes(search.toLowerCase()))
  const contratosMap = useMemo(() => Object.fromEntries(contratos.map(c => [c.id, c])), [contratos])

  const openNew = () => { setEditando(null); setAgregados([]); setForm({ contrato_id:'',empresa_id:'',filial:'',matricula:'',nome:'',rg:'',cargo:'',centro_custo:'',admissao:'',situacao:'NORMAL',data_entrada:'' }); setShowModal(true) }
  const openEdit = (m: any) => { setEditando(m); setAgregados(m.agregados?.map(({ id: _, morador_id: __, ...r }: any) => r)??[]); setForm({...form,...m}); setShowModal(true) }
  const handleToggleDocs = (contratoId: string) => {
    if (!documentosMap[contratoId]) {
      fetchDocumentos(contratoId)
    }
  }
  const handleSave = async () => {
    setSaving(true)
    const sb = createClient()
    let morId: string
    if (editando) {
      const { error } = await sb.from('moradores').update(form).eq('id', editando.id)
      if (error) {
        console.error('Erro ao atualizar morador:', error)
        alert('Erro ao atualizar morador.')
        setSaving(false)
        return
      }
      morId = editando.id
      await sb.from('moradores_agregados').delete().eq('morador_id', morId)
    } else {
      const { data, error } = await sb.from('moradores').insert(form).select('id').single()
      if (error || !data) {
        console.error('Erro ao cadastrar morador:', error)
        alert('Erro ao cadastrar morador.')
        setSaving(false)
        return
      }
      morId = data.id
    }
    if (agregados.length > 0) await sb.from('moradores_agregados').insert(agregados.map(a => ({ ...a, morador_id: morId })))
    await fetchAll(); setShowModal(false); setSaving(false)
  }
  return (
    <div className="p-10">
      <div className="flex items-end justify-between mb-8">
        <div><h1 className="font-serif text-4xl text-gray-900">Banco de Moradores</h1><p className="text-sm text-gray-400 mt-1">Controle de funcionários em imóveis locados</p></div>
        <button onClick={openNew} className="inline-flex items-center gap-2 bg-verde text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-verde-medio transition shadow-sm"><UserPlus size={16}/> Cadastrar Morador</button>
      </div>
      <div className="grid grid-cols-4 gap-5 mb-8">
        {[{l:'Total Moradores',v:moradores.length,c:'text-verde'},{l:'Em Atividade',v:moradores.filter(m=>m.situacao==='NORMAL').length,c:'text-green-600'},{l:'Em Férias',v:moradores.filter(m=>m.situacao==='FERIAS').length,c:'text-blue-600'},{l:'Agregados',v:moradores.reduce((s,m)=>s+(m.agregados?.length??0),0),c:'text-gray-600'}].map(({l,v,c})=>(
          <div key={l} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm"><p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">{l}</p><p className={`font-serif text-4xl ${c}`}>{v}</p></div>
        ))}
      </div>
      <div className="flex gap-3 mb-6">
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2.5 w-80 shadow-sm">
          <Search size={15} className="text-gray-400"/>
          <input type="text" placeholder="Buscar por nome, matrícula, cargo..." value={search} onChange={e=>setSearch(e.target.value)} className="bg-transparent text-sm outline-none w-full placeholder:text-gray-400"/>
        </div>
        <select className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-white outline-none shadow-sm"><option>Todas as situações</option>{SITUACOES.map(s=><option key={s}>{s}</option>)}</select>
      </div>
      {loading?<div className="grid grid-cols-3 gap-5">{[...Array(6)].map((_,i)=><div key={i} className="bg-white rounded-2xl h-52 animate-pulse border border-gray-100"/>)}</div>
      :filtered.length===0?<div className="bg-white rounded-2xl border border-gray-100 p-16 text-center text-gray-400"><Users size={40} className="mx-auto mb-3 opacity-30"/><p className="text-sm">Nenhum morador encontrado.</p></div>
      :<div className="grid grid-cols-3 gap-5">{filtered.map(m=><Card key={m.id} m={m} onEdit={openEdit} contratosMap={contratosMap} documentosMap={documentosMap} loadingDocs={loadingDocs} onToggleDocs={handleToggleDocs}/>)}</div>}
      {showModal&&(
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6" onClick={e=>{if(e.target===e.currentTarget)setShowModal(false)}}>
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl">
            <div className="bg-verde px-8 py-6 flex items-center justify-between shrink-0">
              <h2 className="font-serif text-2xl text-white">{editando?'Editar Morador':'Novo Morador'}</h2>
              <button onClick={()=>setShowModal(false)} className="text-white/60 hover:text-white text-2xl">×</button>
            </div>
            <div className="overflow-y-auto flex-1 p-8">
              <div className="grid grid-cols-3 gap-5 mb-8">
                <div className="col-span-2 flex flex-col gap-1.5"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Nome Completo</label><input value={form.nome} onChange={e=>s('nome',e.target.value)} className={ic}/></div>
                <div className="flex flex-col gap-1.5"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Matrícula</label><input value={form.matricula} onChange={e=>s('matricula',e.target.value)} className={ic}/></div>
                <div className="flex flex-col gap-1.5"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Cargo</label><input value={form.cargo} onChange={e=>s('cargo',e.target.value)} className={ic}/></div>
                <div className="flex flex-col gap-1.5"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Situação</label><select value={form.situacao} onChange={e=>s('situacao',e.target.value)} className={ic}>{SITUACOES.map(st=><option key={st}>{st}</option>)}</select></div>
                <div className="flex flex-col gap-1.5"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Empresa</label><select value={form.empresa_id} onChange={e=>s('empresa_id',e.target.value)} className={ic}><option value="">Selecione...</option>{empresas.map(e=><option key={e.id} value={e.id}>{e.nome}</option>)}</select></div>
                <div className="flex flex-col gap-1.5"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">C.C.</label><input value={form.centro_custo} onChange={e=>s('centro_custo',e.target.value)} className={ic}/></div>
                <div className="flex flex-col gap-1.5"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Admissão</label><input type="date" value={form.admissao} onChange={e=>s('admissao',e.target.value)} className={ic}/></div>
                <div className="flex flex-col gap-1.5"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Data Entrada</label><input type="date" value={form.data_entrada} onChange={e=>s('data_entrada',e.target.value)} className={ic}/></div>
                <div className="col-span-2 flex flex-col gap-1.5"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Contrato Vinculado</label><select value={form.contrato_id} onChange={e=>s('contrato_id',e.target.value)} className={ic}><option value="">Selecione...</option>{contratos.map(c=><option key={c.id} value={c.id}>{c.numero} — {c.locador_nome}</option>)}</select></div>
              </div>
              <div className="border-t border-gray-100 pt-6">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Agregados</p>
                  <button onClick={()=>setAgregados(p=>[...p,{vinculo:'FILHO',nome_completo:'',rg:'',idade:0,data_entrada:new Date().toISOString().split('T')[0],data_saida:null}])} className="text-xs font-semibold text-verde flex items-center gap-1 hover:text-verde-medio"><Plus size={13}/> Adicionar</button>
                </div>
                {agregados.length===0?<p className="text-sm text-gray-400 text-center py-4 bg-gray-50 rounded-xl">Nenhum agregado.</p>:(
                  <div className="flex flex-col gap-3">
                    {agregados.map((a,i)=>(
                      <div key={i} className="grid grid-cols-4 gap-3 p-4 bg-gray-50 rounded-xl relative">
                        <button onClick={()=>setAgregados(p=>p.filter((_,idx)=>idx!==i))} className="absolute right-3 top-3 text-gray-300 hover:text-red-400 text-lg">×</button>
                        <div className="flex flex-col gap-1"><label className="text-[10px] font-bold text-gray-400 uppercase">Vínculo</label><select value={a.vinculo} onChange={e=>setAgregados(p=>p.map((x,idx)=>idx===i?{...x,vinculo:e.target.value}:x))} className={ic+' text-xs'}>{VINCULOS.map(v=><option key={v}>{v}</option>)}</select></div>
                        <div className="flex flex-col gap-1 col-span-2"><label className="text-[10px] font-bold text-gray-400 uppercase">Nome</label><input value={a.nome_completo} onChange={e=>setAgregados(p=>p.map((x,idx)=>idx===i?{...x,nome_completo:e.target.value}:x))} className={ic+' text-xs'}/></div>
                        <div className="flex flex-col gap-1"><label className="text-[10px] font-bold text-gray-400 uppercase">Idade</label><input type="number" value={a.idade} onChange={e=>setAgregados(p=>p.map((x,idx)=>idx===i?{...x,idade:Number(e.target.value)}:x))} className={ic+' text-xs'}/></div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="px-8 py-5 border-t border-gray-100 flex justify-end gap-3 shrink-0">
              <button onClick={()=>setShowModal(false)} className="px-5 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium">Cancelar</button>
              <button onClick={handleSave} disabled={saving||!form.nome} className="px-5 py-2.5 bg-verde text-white rounded-xl text-sm font-semibold hover:bg-verde-medio transition disabled:opacity-50 flex items-center gap-2">
                {saving&&<span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>}
                {editando?'Salvar':'Cadastrar Morador'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
