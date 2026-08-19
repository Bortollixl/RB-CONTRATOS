'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useLocadores } from '@/hooks'
import { Plus, Search, UserCheck, Building2, Edit2, Trash2, Phone, Mail, FileText } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { formatCPF, formatRG, formatCNPJ, formatCEP, formatTelefone, formatDocumento } from '@/lib/utils/formatters'
const ic = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition bg-white"
const ufs = ['AC','AL','AM','AP','BA','CE','DF','ES','GO','MA','MG','MS','MT','PA','PB','PE','PI','PR','RJ','RN','RO','RR','RS','SC','SE','SP','TO']
export default function LocadoresPage() {
  const router = useRouter()
  const { locadores, loading, refetch } = useLocadores()
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editando, setEditando] = useState<any>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ tipo_vinculo:'PESSOA_FISICA',nome:'',profissao:'',rg:'',cpf_cnpj:'',nacionalidade:'Brasileira',estado_civil:'Solteiro',endereco:'',numero:'',cep:'',municipio:'',estado:'SP',email:'',telefone:'' })
  const s = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }))
  const filtered = locadores.filter(l => l.nome?.toLowerCase().includes(search.toLowerCase()) || l.cpf_cnpj?.includes(search) || l.municipio?.toLowerCase().includes(search.toLowerCase()))
  const openNew = () => { setEditando(null); setForm({ tipo_vinculo:'PESSOA_FISICA',nome:'',profissao:'',rg:'',cpf_cnpj:'',nacionalidade:'Brasileira',estado_civil:'Solteiro',endereco:'',numero:'',cep:'',municipio:'',estado:'SP',email:'',telefone:'' }); setShowModal(true) }
  const openEdit = (l: any) => { setEditando(l); setForm({ ...form, ...l }); setShowModal(true) }
  const handleSave = async () => {
    setSaving(true); setError('')
    if (!form.nome) {
      setError('Nome é obrigatório.')
      setSaving(false)
      return
    }
    if (!form.cpf_cnpj) {
      setError('CPF/CNPJ é obrigatório.')
      setSaving(false)
      return
    }
    try {
      const sb = createClient() as any
      const rawCpfCnpj = form.cpf_cnpj?.replace(/\D/g,'')
      if (!rawCpfCnpj) {
        setError('CPF/CNPJ inválido.')
        setSaving(false)
        return
      }
      const payload = { 
        ...form, 
        cpf_cnpj: rawCpfCnpj, 
        cep: form.cep?.replace(/\D/g,'')||null,
        telefone: form.telefone?.replace(/\D/g,'')||null 
      }
      if (editando) {
        const { error: updErr } = await sb.from('locadores').update(payload).eq('id', editando.id)
        if (updErr) { setError(updErr.message || 'Erro ao salvar locador.'); setSaving(false); return }
      } else {
        const { error: insErr } = await sb.from('locadores').insert(payload).select()
        if (insErr) { setError(insErr.message || 'Erro ao salvar locador.'); setSaving(false); return }
      }
      await refetch(); setShowModal(false)
    } catch (err: any) {
      setError(err.message || 'Erro ao salvar locador. Verifique os dados.')
    }
    setSaving(false)
  }
  const handleDelete = async (id: string) => {
    if (!confirm('Deseja remover este locador?')) return
    await (createClient() as any).from('locadores').update({ ativo: false }).eq('id', id); await refetch()
  }
  return (
    <div className="p-10">
      <div className="flex items-end justify-between mb-8">
        <div><h1 className="font-serif text-4xl text-gray-900">Locadores</h1><p className="text-sm text-gray-400 mt-1">{locadores.length} locador{locadores.length!==1?'es':''} cadastrado{locadores.length!==1?'s':''}</p></div>
        <button onClick={openNew} className="inline-flex items-center gap-2 bg-verde text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-verde-medio transition shadow-sm"><Plus size={16}/> Cadastrar Locador</button>
      </div>
      <div className="flex gap-3 mb-6">
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2.5 w-80 shadow-sm">
          <Search size={15} className="text-gray-400"/>
          <input type="text" placeholder="Buscar por nome, CPF, cidade..." value={search} onChange={e=>setSearch(e.target.value)} className="bg-transparent text-sm outline-none w-full placeholder:text-gray-400"/>
        </div>
      </div>
      {loading ? <div className="grid grid-cols-3 gap-5">{[...Array(6)].map((_,i)=><div key={i} className="bg-white rounded-2xl border h-44 animate-pulse"/>)}</div>
      : filtered.length===0 ? <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center text-gray-400"><UserCheck size={40} className="mx-auto mb-3 opacity-30"/><p className="text-sm">Nenhum locador encontrado.</p></div>
      : (
        <div className="grid grid-cols-3 gap-5">
          {filtered.map(l=>(
            <div key={l.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md hover:-translate-y-0.5 transition-all group">
              <div className="flex items-start justify-between mb-4">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${l.tipo_vinculo==='PESSOA_FISICA'?'bg-verde-suave text-verde':'bg-blue-50 text-blue-600'}`}>{l.tipo_vinculo==='PESSOA_FISICA'?<UserCheck size={20}/>:<Building2 size={20}/>}</div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={()=>router.push(`/contratos/novo?locador=${l.id}`)} title="Novo contrato com este locador" className="p-1.5 rounded-lg hover:bg-verde-suave text-gray-400 hover:text-verde transition"><FileText size={14}/></button>
                  <button onClick={()=>openEdit(l)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-verde transition"><Edit2 size={14}/></button>
                  <button onClick={()=>handleDelete(l.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition"><Trash2 size={14}/></button>
                </div>
              </div>
              <h3 className="font-bold text-gray-900 text-[15px] leading-tight mb-1 truncate">{l.nome}</h3>
               <p className="text-xs text-gray-400 font-mono mb-3">{formatDocumento(l.cpf_cnpj)}</p>
              {l.profissao&&<p className="text-xs text-gray-500 mb-1">{l.profissao} • {l.estado_civil}</p>}
              {l.municipio&&<p className="text-xs text-gray-400">{l.municipio} — {l.estado}</p>}
              <div className="mt-4 pt-4 border-t border-gray-50 flex flex-col gap-1.5">
                {l.email&&<div className="flex items-center gap-2 text-xs text-gray-500"><Mail size={11} className="text-gray-300"/><span className="truncate">{l.email}</span></div>}
                {l.telefone&&<div className="flex items-center gap-2 text-xs text-gray-500"><Phone size={11} className="text-gray-300"/>{l.telefone}</div>}
              </div>
            </div>
          ))}
        </div>
      )}
      {showModal&&(
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6" onClick={e=>{if(e.target===e.currentTarget)setShowModal(false)}}>
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">
            <div className="bg-verde px-8 py-6 flex items-center justify-between shrink-0">
              <h2 className="font-serif text-2xl text-white">{editando?'Editar Locador':'Novo Locador'}</h2>
              <button onClick={()=>setShowModal(false)} className="text-white/60 hover:text-white text-2xl">×</button>
            </div>
            <div className="overflow-y-auto flex-1 p-8">
              <div className="grid grid-cols-2 gap-5">
                <div className="col-span-2 flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Tipo de Vínculo</label>
                  <div className="flex gap-3">{[['PESSOA_FISICA','Pessoa Física'],['PESSOA_JURIDICA','Pessoa Jurídica']].map(([v,l])=>(<button key={v} onClick={()=>s('tipo_vinculo',v)} className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border-2 transition ${form.tipo_vinculo===v?'bg-verde border-verde text-white':'border-gray-200 text-gray-600'}`}>{l}</button>))}</div>
                </div>
                 {[{k:'nome',l:'Nome / Razão Social',sp:'col-span-2',t:'text'},{k:'profissao',l:'Profissão',t:'text'},{k:'rg',l:'RG',t:'text',fmt:formatRG},{k:'cpf_cnpj',l:'CPF / CNPJ',t:'text',fmt:formatDocumento},{k:'estado_civil',l:'Estado Civil',t:'select',opts:['Solteiro','Solteira','Casado','Casada','Divorciado','Divorciada','Viúvo','Viúva']},{k:'endereco',l:'Endereço',sp:'col-span-2',t:'text'},{k:'numero',l:'Número',t:'text'},{k:'cep',l:'CEP',t:'text',fmt:formatCEP},{k:'municipio',l:'Município',t:'text'},{k:'estado',l:'UF',t:'select',opts:ufs},{k:'email',l:'E-mail',t:'email'},{k:'telefone',l:'Telefone',t:'tel',fmt:formatTelefone}].map(({k,l,sp='',t,opts,fmt})=>(
                  <div key={k} className={`flex flex-col gap-1.5 ${sp}`}>
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">{l}</label>
                    {t==='select'?<select value={(form as any)[k]} onChange={e=>s(k,e.target.value)} className={ic}>{opts?.map((o:string)=><option key={o}>{o}</option>)}</select>:<input type={t} value={(fmt||((v:string)=>v))((form as any)[k]||'')} onChange={e=>s(k,e.target.value)} className={ic}/>}
                  </div>
                ))}
              </div>
            </div>
<div className="px-8 py-5 border-t border-gray-100 flex justify-end gap-3 shrink-0">
               {error&&<p className="text-red-500 text-sm mr-auto">{error}</p>}
               <button onClick={()=>setShowModal(false)} className="px-5 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium">Cancelar</button>
              <button onClick={handleSave} disabled={saving} className="px-5 py-2.5 bg-verde text-white rounded-xl text-sm font-semibold hover:bg-verde-medio transition disabled:opacity-50 flex items-center gap-2">
                {saving&&<span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>}
                {editando?'Salvar Alterações':'Cadastrar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
