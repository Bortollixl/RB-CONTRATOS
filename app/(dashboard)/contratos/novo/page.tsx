'use client'
import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useEmpresas, useFazendas, useLocadoresSearch, useImoveisSearch } from '@/hooks'
import { usePermissions } from '@/hooks/usePermissions'
import { CheckCircle2 } from 'lucide-react'
import { formatCPF, formatCNPJ, formatDocumento } from '@/lib/utils/formatters'
import type { Database } from '@/types/database.types'
import { InputText, InputCep, InputRG, InputCpfCnpj, InputFone, InputNum, Sec, MunicipioInput, UFS, ic, errCls } from '@/app/(dashboard)/contratos/[id]/_form'
import { notifyContractCreated, notifyContractSentForReview } from '@/lib/notifications/trigger'

const STEPS = ['Tipo','Locador','Empresa','Imóvel','Pagamento','Testemunhas']
const ufs = UFS

const EntityResults = ({ items = [], loading, getKey, getLabel, getSub, selectedId, onSelect, novoLabel, onNovo }: any) => {
  const list = items || []
  if (loading) return <li className="px-3.5 py-2 text-sm text-gray-400">Buscando…</li>
  return (<>
    {list.length === 0 && <li className="px-3.5 py-2 text-sm text-gray-400">Nenhum registro encontrado</li>}
    {list.map((it: any) => (
      <li key={getKey(it)} onMouseDown={() => onSelect(it)} className={`px-3.5 py-2 text-sm hover:bg-verde/10 cursor-pointer ${getKey(it) === selectedId ? 'bg-verde-suave' : ''}`}>
        <p className="font-medium text-gray-800">{getLabel(it)}</p>
        {getSub && <p className="text-xs text-gray-400">{getSub(it)}</p>}
      </li>
    ))}
    {onNovo && <li onMouseDown={onNovo} className="px-3.5 py-2 text-sm text-verde font-semibold hover:bg-verde/10 cursor-pointer border-t border-gray-100">+ {novoLabel || 'Cadastrar novo'}</li>}
  </>)
}

const EntitySearchSelect = ({ fetcher, label, placeholder, getKey, getLabel, getSub, selectedId, onSelect, novoLabel, onNovo, className = '', disabled }: any) => {
  const [open, setOpen] = useState(false)
  const [term, setTerm] = useState('')
  const { items, loading } = fetcher(term)
  const selecionar = (item: any) => { onSelect(item); setOpen(false); setTerm('') }
  return (<div className={`flex flex-col gap-1.5 ${className} relative`}>
    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">{label}</label>
    <input
      value={term}
      disabled={disabled}
      onChange={e => { setTerm(e.target.value); setOpen(true) }}
      onFocus={() => setOpen(true)}
      onBlur={() => setTimeout(() => setOpen(false), 150)}
      placeholder={placeholder}
      autoComplete="off"
      className={`${ic} ${disabled ? 'bg-gray-50 text-gray-400' : ''}`}
    />
    {open && !disabled && (
      <ul className="absolute z-20 top-full mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-auto">
        <EntityResults items={items} loading={loading} getKey={getKey} getLabel={getLabel} getSub={getSub} selectedId={selectedId} onSelect={selecionar} novoLabel={novoLabel} onNovo={onNovo}/>
      </ul>
    )}
  </div>)
}

export default function NovoContratoPage() {
  const router = useRouter()
  const { empresas } = useEmpresas()
  const [step, setStep] = useState(0)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const { canCreateContracts, loading: permLoading, isJosinei, isGabriel, profile } = usePermissions()
  const [accessDenied, setAccessDenied] = useState(false)
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null)
  const [showJumpscare, setShowJumpscare] = useState(false)

  useEffect(() => {
    createClient().auth.getUser().then(({ data }) => {
      setCurrentUserEmail(data.user?.email ?? null)
    })
  }, [])

  useEffect(() => {
    if (currentUserEmail === 'aquila.nascimento@resinasbrasil.com.br') {
      setShowJumpscare(true)
    }
  }, [currentUserEmail])

  useEffect(() => {
    if (!permLoading) {
      console.log('[NovoContrato] Permissões carregadas:', {
        isJosinei,
        canCreateContracts,
        profile,
        accessDenied
      })
      
      if (!isJosinei && !isGabriel) {
        setAccessDenied(true)
      } else {
        setAccessDenied(false)
      }
    }
  }, [isJosinei, isGabriel, canCreateContracts, permLoading, profile])
  const [form, setForm] = useState<any>({
    locador_id:'',imovel_id:'',tipo_contrato:'NOVO_INICIAL',tipo_vinculo:'PESSOA_FISICA',acordo_contratual:'COM_CAUCAO',
    quantidade_caucao:1,numero_contrato:'1° Contrato',locador_nome:'',locador_nacionalidade:'Brasileira',
    locador_estado_civil:'Solteiro',locador_profissao:'',locador_rg:'',locador_cpf_cnpj:'',
    locador_endereco:'',locador_numero:'',locador_cep:'',locador_municipio:'',locador_estado:'SP',
    locador_email:'',locador_telefone:'',empresa_id:'',fazenda_id:'',imovel_endereco:'',
    imovel_numero:'',imovel_cep:'',imovel_municipio:'',imovel_estado:'SP',data_inicio:'',
    data_termino:'',periodo_meses:12,valor_aluguel:'',banco:'',agencia:'',tipo_conta:'CORRENTE',
    numero_conta:'',dia_vencimento:5,primeiro_pagamento:'',testemunha1_nome:'',testemunha1_cpf:'',
    testemunha2_nome:'',testemunha2_cpf:'',
  })

  useEffect(() => {
    const saved = localStorage.getItem('novo-contrato-draft')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setStep(parsed.step || 0)
        const { step: _, ...formData } = parsed
        setForm((f: any) => ({ ...f, ...formData }))
      } catch {}
    }
  }, [])
  
  const s = (k: string, v: string | number) => setForm((f: any) => ({ ...f, [k]: v }))
  useEffect(() => { setErrors({}) }, [step])

  const REQUIRED_BY_STEP: Record<number, string[]> = {
    0: [],
    1: ['locador_nome','locador_profissao','locador_rg','locador_cpf_cnpj','locador_endereco','locador_numero','locador_cep','locador_municipio','locador_email','locador_telefone'],
    2: ['empresa_id','fazenda_id'],
    3: ['imovel_endereco','imovel_numero','imovel_cep','imovel_municipio','data_inicio','data_termino','periodo_meses','valor_aluguel'],
    4: ['banco','agencia','numero_conta','primeiro_pagamento'],
    5: ['testemunha1_cpf','testemunha2_nome','testemunha2_cpf'],
  }
  const validateStep = (st: number) => {
    const next: Record<string, string> = {}
    for (const k of REQUIRED_BY_STEP[st] || []) {
      if (!form[k] || String(form[k]).trim() === '') next[k] = 'Campo obrigatório'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }
  useEffect(() => {
    if (form) {
      const draft = { ...form, step }
      localStorage.setItem('novo-contrato-draft', JSON.stringify(draft))
    }
  }, [form, step])
  const clearDraft = () => localStorage.removeItem('novo-contrato-draft')
  const { fazendas } = useFazendas(form?.empresa_id)

  const selecionarLocador = (loc: any) => {
    s('locador_id', loc.id)
    s('locador_nome', loc.nome || '')
    s('locador_nacionalidade', loc.nacionalidade || 'Brasileira')
    s('locador_estado_civil', loc.estado_civil || 'Solteiro')
    s('locador_profissao', loc.profissao || '')
    s('locador_rg', loc.rg || '')
    s('locador_cpf_cnpj', loc.cpf_cnpj || '')
    s('locador_endereco', loc.endereco || '')
    s('locador_numero', loc.numero || '')
    s('locador_cep', loc.cep || '')
    s('locador_municipio', loc.municipio || '')
    s('locador_estado', loc.estado || 'SP')
    s('locador_email', loc.email || '')
    s('locador_telefone', loc.telefone || '')
    if (loc.tipo_vinculo) s('tipo_vinculo', loc.tipo_vinculo)
    setErrors({})
  }
  const limparLocador = () => {
    s('locador_id', '')
    setForm((f: any) => ({
      ...f, locador_nome:'',locador_profissao:'',locador_rg:'',locador_cpf_cnpj:'',
      locador_endereco:'',locador_numero:'',locador_cep:'',locador_municipio:'',
      locador_email:'',locador_telefone:'',
    }))
  }
  const selecionarImovel = (imv: any) => {
    s('imovel_id', imv.id)
    s('imovel_endereco', imv.endereco || '')
    s('imovel_numero', imv.numero || '')
    s('imovel_cep', imv.cep || '')
    s('imovel_municipio', imv.municipio || '')
    s('imovel_estado', imv.estado || 'SP')
    setErrors({})
  }
  const limparImovel = () => {
    s('imovel_id', '')
    setForm((f: any) => ({
      ...f, imovel_endereco:'',imovel_numero:'',imovel_cep:'',imovel_municipio:'',
    }))
  }

  const params = useSearchParams()
  useEffect(() => {
    const locId = params.get('locador')
    if (!locId) return
    createClient().from('locadores').select('*').eq('id', locId).eq('ativo', true).single()
      .then(({ data }: any) => { if (data) selecionarLocador(data) })
  }, [params])

  const handleSave = async () => {
    setSaving(true)
    const sb = createClient() as any
    const { data: { user } } = await sb.auth.getUser()
    const userId = user?.id

    if (form.locador_municipio?.trim() && form.locador_estado) {
      await sb.rpc('garantir_municipio', { p_nome: form.locador_municipio, p_uf: form.locador_estado, p_usuario: userId })
    }
    if (form.imovel_municipio?.trim() && form.imovel_estado) {
      await sb.rpc('garantir_municipio', { p_nome: form.imovel_municipio, p_uf: form.imovel_estado, p_usuario: userId })
    }

    let locId = form.locador_id
    if (!locId) {
      const { data: loc } = await sb.from('locadores').upsert({
        tipo_vinculo:form.tipo_vinculo,nome:form.locador_nome,profissao:form.locador_profissao,
        rg:form.locador_rg,cpf_cnpj:form.locador_cpf_cnpj.replace(/\D/g,''),
        nacionalidade:form.locador_nacionalidade,estado_civil:form.locador_estado_civil,
        endereco:form.locador_endereco,numero:form.locador_numero,cep:form.locador_cep.replace(/\D/g,''),
        municipio:form.locador_municipio,estado:form.locador_estado,email:form.locador_email,telefone:form.locador_telefone.replace(/\D/g,''),
      },{ onConflict:'cpf_cnpj' }).select('id').single()
      if (!loc) { setSaving(false); return }
      locId = loc.id
    }

    let imvId = form.imovel_id
    if (!imvId) {
      const { data: imv } = await sb.from('imoveis').insert({
        locador_id:locId,endereco:form.imovel_endereco,numero:form.imovel_numero,
        cep:form.imovel_cep.replace(/\D/g,''),municipio:form.imovel_municipio,estado:form.imovel_estado,
      }).select('id').single()
      if (!imv) { setSaving(false); return }
      imvId = imv.id
    }

    const { data: num } = await sb.rpc('gerar_numero_contrato')
    const { data: ct } = await sb.from('contratos').insert({
      numero:num,tipo_contrato:form.tipo_contrato,tipo_vinculo:form.tipo_vinculo,
      tipo_pagamento:'DEPOSITO_TRANSFERENCIA',acordo_contratual:form.acordo_contratual,
      quantidade_caucao:Number(form.quantidade_caucao),numero_contrato:form.numero_contrato,
      locador_id:locId,imovel_id:imvId,empresa_id:form.empresa_id,
      fazenda_id:form.fazenda_id||null,data_inicio:form.data_inicio,data_termino:form.data_termino,
      periodo_meses:Number(form.periodo_meses),valor_aluguel:Number(form.valor_aluguel),
      banco:form.banco,agencia:form.agencia,tipo_conta:form.tipo_conta,numero_conta:form.numero_conta,
      dia_vencimento:Number(form.dia_vencimento),primeiro_pagamento:form.primeiro_pagamento||null,
      testemunha1_nome:form.testemunha1_nome,testemunha1_cpf:form.testemunha1_cpf,
      testemunha2_nome:form.testemunha2_nome||null,testemunha2_cpf:form.testemunha2_cpf||null,
      status:'pendente_revisao',
      criado_por:userId,
    }).select('id').single()
    setSaving(false)
    if (ct) {
      notifyContractCreated(userId, num, ct.id).catch(() => {})
      notifyContractSentForReview('ebaf762b-3a29-47ba-bad4-95990411d942', num, ct.id).catch(() => {})
      clearDraft()
      router.push(`/contratos/${ct.id}`)
    }
  }

  return (
    <div className="p-10">
      {showJumpscare && (
        <div className="fixed inset-0 z-[9999] bg-black flex items-center justify-center">
          <video 
            src="/uploads/VIDEO.mp4" 
            autoPlay 
            controls 
            className="max-w-full max-h-full"
            onEnded={() => setShowJumpscare(false)}
          />
          <button 
            onClick={() => setShowJumpscare(false)}
            className="absolute top-4 right-4 text-white/70 hover:text-white text-2xl font-bold z-10"
          >
            ×
          </button>
        </div>
      )}
      {accessDenied && (
        <div className="mb-8 bg-red-50 border border-red-200 rounded-2xl p-6 flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-red-600 shrink-0">
            <span className="text-lg">🔒</span>
          </div>
          <div>
            <h3 className="text-base font-bold text-red-900">Acesso negado</h3>
            <p className="text-sm text-red-700 mt-1">
              Você não tem permissão para criar contratos. Apenas <strong>Josinei</strong> pode realizar esta ação.
            </p>
          </div>
        </div>
      )}

      {!accessDenied && (
        <>
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm text-gray-400 mb-3"><a href="/contratos" className="hover:text-verde">Contratos</a><span>/</span><span className="text-gray-700 font-medium">Novo Contrato</span></div>
                <h1 className="font-serif text-4xl text-gray-900">Novo Contrato</h1>
                <p className="text-sm text-gray-400 mt-1">Preencha todos os dados para gerar o contrato</p>
              </div>
              <img src="/images/logogrupo.png" alt="Grupo RB" className="h-[35px] w-auto object-contain" />
            </div>
          </div>

          <div className="flex mb-10 relative">
            <div className="absolute top-5 left-10 right-10 h-0.5 bg-gray-200 z-0"/>
            {STEPS.map((st,i) => (
              <div key={st} className="flex-1 flex flex-col items-center gap-2 z-10">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all ${i<step?'bg-verde border-verde text-white':i===step?'bg-verde-brilho border-verde-brilho text-verde ring-4 ring-verde-brilho/20':'bg-white border-gray-200 text-gray-400'}`}>
                  {i<step?<CheckCircle2 size={18}/>:i+1}
                </div>
                <span className={`text-[11px] font-semibold uppercase tracking-wide text-center ${i===step?'text-verde':i<step?'text-verde-medio':'text-gray-400'}`}>{st}</span>
              </div>
            ))}
          </div>

          <div className="space-y-6">
            {step===0&&<Sec title="Configuração do Contrato" icon="📋">
              <div className="grid grid-cols-3 gap-5">
            <div className="flex flex-col gap-1.5"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Tipo de Contrato</label><select value={form.tipo_contrato} onChange={(e: any)=>s('tipo_contrato',e.target.value)} className={ic}><option value="NOVO_INICIAL">Novo-Inicial (com Laudo)</option><option value="RENOVACAO">Renovação</option></select></div>
            <div className="flex flex-col gap-1.5"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Tipo de Vínculo</label><select value={form.tipo_vinculo} onChange={(e: any)=>s('tipo_vinculo',e.target.value)} className={ic}><option value="PESSOA_FISICA">Pessoa Física</option><option value="PESSOA_JURIDICA">Pessoa Jurídica</option></select></div>
            <div className="flex flex-col gap-1.5"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Acordo Contratual</label><select value={form.acordo_contratual} onChange={(e: any)=>s('acordo_contratual',e.target.value)} className={ic}><option value="COM_CAUCAO">Com Caução</option><option value="COM_CAUCAO_IPTU">Com Caução e IPTU</option><option value="COM_CAUCAO_MULTA">Com Caução e Multa</option><option value="PADRAO">Padrão</option></select></div>
            <InputNum label="Qtd. Caução" min="1" max="3" value={form.quantidade_caucao} onChange={(v: string) => s('quantidade_caucao', v)}/>
            <div className="flex flex-col gap-1.5"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Número do Contrato</label><select value={form.numero_contrato} onChange={(e: any)=>s('numero_contrato',e.target.value)} className={ic}>{['1° Contrato','1° Aditivo','2° Aditivo','3° Aditivo','4° Aditivo','5° Aditivo'].map(v=><option key={v}>{v}</option>)}</select></div>
          </div>
        </Sec>}

        {step===1&&<Sec title="Informações do Locador" icon="👤">
          <div className="grid grid-cols-3 gap-5">
            <EntitySearchSelect
              className="col-span-3"
              fetcher={useLocadoresSearch}
              label="Locador (selecione um cadastro existente)"
              placeholder="Busque por nome, CPF/CNPJ ou município — ou cadastre um novo"
              getKey={(l:any)=>l.id}
              getLabel={(l:any)=>l.nome}
              getSub={(l:any)=>formatDocumento(l.cpf_cnpj)+(l.municipio?` • ${l.municipio}/${l.estado}`:'')}
              selectedId={form.locador_id}
              onSelect={selecionarLocador}
              novoLabel="Cadastrar novo locador (preencher manualmente)"
              onNovo={limparLocador}
            />
            {form.locador_id && (
              <div className="col-span-3 flex items-center justify-between bg-verde-suave/40 border border-verde/20 rounded-xl px-4 py-2.5">
                <span className="text-[12px] text-verde-medio font-medium">✓ Locador selecionado do cadastro — campos preenchidos automaticamente</span>
                <button type="button" onClick={limparLocador} className="text-[11px] text-gray-500 hover:text-red-500 underline">Cadastrar novo / Limpar</button>
              </div>
            )}
            <div className="col-span-2"><InputText label="Nome Completo" value={form.locador_nome} onChange={(v: any)=>s('locador_nome',v)} className="col-span-2" error={errors.locador_nome} disabled={!!form.locador_id}/></div>
            <div className="flex flex-col gap-1"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Nacionalidade</label><select value={form.locador_nacionalidade} onChange={(e: any)=>s('locador_nacionalidade',e.target.value)} className={ic} disabled={!!form.locador_id}><option>Brasileira</option><option>Brasileiro</option></select></div>
            <div className="flex flex-col gap-1"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Estado Civil</label><select value={form.locador_estado_civil} onChange={(e: any)=>s('locador_estado_civil',e.target.value)} className={ic} disabled={!!form.locador_id}>{['Solteiro','Solteira','Casado','Casada','Divorciado','Divorciada','Viúvo','Viúva'].map(v=><option key={v}>{v}</option>)}</select></div>
            <InputText label="Profissão" value={form.locador_profissao} onChange={(v: any)=>s('locador_profissao',v)} error={errors.locador_profissao} disabled={!!form.locador_id}/>
            <InputRG label="RG" value={form.locador_rg} onChange={(v: any)=>s('locador_rg',v)} error={errors.locador_rg} disabled={!!form.locador_id}/>
            <InputCpfCnpj label="CPF / CNPJ" value={form.locador_cpf_cnpj} onChange={(v: any)=>s('locador_cpf_cnpj',v)} error={errors.locador_cpf_cnpj} disabled={!!form.locador_id}/>
            <div className="col-span-2"><InputText label="Endereço" value={form.locador_endereco} onChange={(v: any)=>s('locador_endereco',v)} className="col-span-2" error={errors.locador_endereco} disabled={!!form.locador_id}/></div>
            <InputText label="Número" value={form.locador_numero} onChange={(v: any)=>s('locador_numero',v)} error={errors.locador_numero} disabled={!!form.locador_id}/>
            <InputCep label="CEP" value={form.locador_cep} onChange={(v: any)=>s('locador_cep',v)} error={errors.locador_cep} disabled={!!form.locador_id}/>
            <MunicipioInput label="Município" value={form.locador_municipio} uf={form.locador_estado} onChange={(v: any)=>s('locador_municipio',v)} error={errors.locador_municipio} disabled={!!form.locador_id}/>
            <div className="flex flex-col gap-1"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">UF</label><select value={form.locador_estado} onChange={(e: any)=>s('locador_estado',e.target.value)} className={ic} disabled={!!form.locador_id}>{ufs.map(u=><option key={u}>{u}</option>)}</select></div>
            <InputText label="E-mail" type="email" value={form.locador_email} onChange={(v: any)=>s('locador_email',v)} error={errors.locador_email} disabled={!!form.locador_id}/>
            <InputFone label="Telefone" value={form.locador_telefone} onChange={(v: any)=>s('locador_telefone',v)} error={errors.locador_telefone} disabled={!!form.locador_id}/>
          </div>
        </Sec>}

        {step===2&&<Sec title="Dados da Empresa (Locatária)" icon="🏭">
          <div className="grid grid-cols-2 gap-5">
            <div className="col-span-2 flex flex-col gap-1.5"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Empresa Locatária</label><select value={form.empresa_id} onChange={(e: any)=>s('empresa_id',e.target.value)} className={`${ic} ${errCls(errors.empresa_id)}`}><option value="">Selecione...</option>{empresas.map(e=><option key={e.id} value={e.id}>{e.nome}</option>)}</select>{errors.empresa_id&&<span className="text-[11px] text-red-500">{errors.empresa_id}</span>}</div>
            <div className="col-span-2 flex flex-col gap-1.5"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Fazenda / Centro de Custo</label><select value={form.fazenda_id} onChange={(e: any)=>s('fazenda_id',e.target.value)} className={`${ic} ${errCls(errors.fazenda_id)}`} disabled={!form.empresa_id}><option value="">Selecione...</option>{fazendas.map(f=><option key={f.id} value={f.id}>{f.nome} — C.C: {f.centro_custo}</option>)}</select>{errors.fazenda_id&&<span className="text-[11px] text-red-500">{errors.fazenda_id}</span>}</div>
            {form.fazenda_id && (fazendas.find(f=>f.id===form.fazenda_id)?.centro_custo) && (
              <div className="col-span-2 flex items-center gap-2 text-[11px] text-gray-500"><span className="font-bold text-gray-400 uppercase tracking-wide">Centro de Custo vinculado:</span><span className="px-2 py-0.5 bg-verde-suave text-verde font-semibold rounded font-mono">{fazendas.find(f=>f.id===form.fazenda_id)?.centro_custo}</span></div>
            )}
          </div>
        </Sec>}

        {step===3&&<Sec title="Dados do Imóvel Locado" icon="🏠">
          <div className="grid grid-cols-4 gap-5">
            <EntitySearchSelect
              className="col-span-4"
              fetcher={useImoveisSearch}
              label="Imóvel (selecione um cadastro existente)"
              placeholder={form.locador_id ? "Busque endereço, município ou CEP — ou cadastre um novo" : "Selecione um locador antes, ou cadastre um imóvel novo abaixo"}
              getKey={(i:any)=>i.id}
              getLabel={(i:any)=>`${i.endereco}${i.numero?`, ${i.numero}`:''}`}
              getSub={(i:any)=>`${i.municipio||''}/${i.estado||''}${i.cep?` • CEP ${i.cep}`:''}`}
              selectedId={form.imovel_id}
              onSelect={selecionarImovel}
              novoLabel="Cadastrar novo imóvel (preencher manualmente)"
              onNovo={limparImovel}
              disabled={!form.locador_id}
            />
            {form.imovel_id && (
              <div className="col-span-4 flex items-center justify-between bg-verde-suave/40 border border-verde/20 rounded-xl px-4 py-2.5">
                <span className="text-[12px] text-verde-medio font-medium">✓ Imóvel selecionado do cadastro — campos preenchidos automaticamente</span>
                <button type="button" onClick={limparImovel} className="text-[11px] text-gray-500 hover:text-red-500 underline">Cadastrar novo / Limpar</button>
              </div>
            )}
            <div className="col-span-3"><InputText label="Endereço" value={form.imovel_endereco} onChange={(v: any)=>s('imovel_endereco',v)} className="col-span-3" error={errors.imovel_endereco} disabled={!!form.imovel_id}/></div>
            <InputText label="Número" value={form.imovel_numero} onChange={(v: any)=>s('imovel_numero',v)} error={errors.imovel_numero} disabled={!!form.imovel_id}/>
            <InputCep label="CEP" value={form.imovel_cep} onChange={(v: any)=>s('imovel_cep',v)} error={errors.imovel_cep} disabled={!!form.imovel_id}/>
            <div className="col-span-2"><MunicipioInput label="Município" value={form.imovel_municipio} uf={form.imovel_estado} onChange={(v: any)=>s('imovel_municipio',v)} className="col-span-2" error={errors.imovel_municipio} disabled={!!form.imovel_id}/></div>
            <div className="flex flex-col gap-1"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">UF</label><select value={form.imovel_estado} onChange={(e: any)=>s('imovel_estado',e.target.value)} className={ic} disabled={!!form.imovel_id}>{ufs.map(u=><option key={u}>{u}</option>)}</select></div>
            <InputText label="Início" type="date" value={form.data_inicio} onChange={(v: any)=>s('data_inicio',v)} error={errors.data_inicio} disabled={!!form.imovel_id}/>
            <InputText label="Término" type="date" value={form.data_termino} onChange={(v: any)=>s('data_termino',v)} error={errors.data_termino} disabled={!!form.imovel_id}/>
            <InputNum label="Período (meses)" value={form.periodo_meses} onChange={(v: any)=>s('periodo_meses',v)} error={errors.periodo_meses} disabled={!!form.imovel_id}/>
            <InputNum label="Valor Aluguel (R$)" step="0.01" value={form.valor_aluguel} onChange={(v: any)=>s('valor_aluguel',v)} error={errors.valor_aluguel} disabled={!!form.imovel_id}/>
          </div>
        </Sec>}

        {step===4&&<Sec title="Dados Bancários" icon="🏦">
          <div className="grid grid-cols-4 gap-5">
            <div className="col-span-2 flex flex-col gap-1.5"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Banco</label><select value={form.banco} onChange={(e: any)=>s('banco',e.target.value)} className={`${ic} ${errCls(errors.banco)}`}><option value="">Selecione...</option>{['Banco Bradesco S.A.','Banco Bradesco Financiamentos S.A.','Banco do Brasil S.A.','Banco Santander (Brasil) S.A.','Itaú Unibanco S.A.','Caixa Econômica Federal','Banco Inter S.A.','Nu Pagamentos S.A'].map(b=><option key={b}>{b}</option>)}</select>{errors.banco&&<span className="text-[11px] text-red-500">{errors.banco}</span>}</div>
            <InputText label="Agência" value={form.agencia} onChange={(v: any)=>s('agencia',v)} error={errors.agencia}/>
            <div className="flex flex-col gap-1.5"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Tipo Conta</label><select value={form.tipo_conta} onChange={(e: any)=>s('tipo_conta',e.target.value)} className={ic}><option value="CORRENTE">Conta Corrente</option><option value="POUPANCA">Conta Poupança</option></select></div>
            <InputText label="Número da Conta" value={form.numero_conta} onChange={(v: any)=>s('numero_conta',v)} error={errors.numero_conta}/>
            <div className="flex flex-col gap-1.5"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Dia Vencimento</label><select value={form.dia_vencimento} onChange={(e: any)=>s('dia_vencimento',Number(e.target.value))} className={ic}><option value={5}>05</option><option value={10}>10</option></select></div>
            <InputText label="1º Pagamento" type="date" value={form.primeiro_pagamento} onChange={(v: any)=>s('primeiro_pagamento',v)} error={errors.primeiro_pagamento}/>
          </div>
        </Sec>}

        {step===5&&<Sec title="Testemunhas" icon="✍️">
          <div className="grid grid-cols-2 gap-5">
            <InputCpfCnpj label="CPF Testemunha 1" value={form.testemunha1_cpf} onChange={(v: any)=>s('testemunha1_cpf',v)} error={errors.testemunha1_cpf}/>
            <InputText label="Testemunha 2" value={form.testemunha2_nome} onChange={(v: any)=>s('testemunha2_nome',v)} error={errors.testemunha2_nome}/>
            <InputCpfCnpj label="CPF Testemunha 2" value={form.testemunha2_cpf} onChange={(v: any)=>s('testemunha2_cpf',v)} error={errors.testemunha2_cpf}/>
          </div>
        </Sec>}

        <div className="flex items-center justify-between pt-2">
          <button onClick={()=>setStep(p=>Math.max(0,p-1))} disabled={step===0} className="px-5 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200 transition disabled:opacity-40">← Anterior</button>
          {step<STEPS.length-1
            ? <button onClick={()=>{ if (validateStep(step)) setStep(p=>p+1) }} className="px-5 py-2.5 bg-verde text-white rounded-xl text-sm font-semibold hover:bg-verde-medio transition">Próximo →</button>
            : <button onClick={()=>{ if (validateStep(step)) handleSave() }} disabled={saving} className="px-5 py-2.5 bg-verde text-white rounded-xl text-sm font-semibold hover:bg-verde-medio transition disabled:opacity-50 flex items-center gap-2">
                {saving&&<span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>}
                ✓ Salvar Contrato
              </button>
          }
        </div>
      </div>
      </>
    )}
    </div>
  )
}
