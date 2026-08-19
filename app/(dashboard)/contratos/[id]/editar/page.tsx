'use client'
import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useContrato } from '@/hooks'
import { CheckCircle2 } from 'lucide-react'
import { InputText, InputCep, InputNum, InputCpfCnpj, InputFone, Sec, MunicipioInput } from '@/app/(dashboard)/contratos/[id]/_form'

const BANCOS = ['Banco Bradesco S.A.','Banco Bradesco Financiamentos S.A.','Banco do Brasil S.A.','Banco Santander (Brasil) S.A.','Itaú Unibanco S.A.','Caixa Econômica Federal','Banco Inter S.A.','Nu Pagamentos S.A']

export default function EditarContratoPage() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const { contrato: c, loading } = useContrato(id)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [ok, setOk] = useState(false)
  const [form, setForm] = useState<any>({
    data_inicio:'',data_termino:'',periodo_meses:12,valor_aluguel:'',
    banco:'',agencia:'',tipo_conta:'CORRENTE',numero_conta:'',
    dia_vencimento:5,primeiro_pagamento:'',
    testemunha1_nome:'',testemunha1_cpf:'',testemunha2_nome:'',testemunha2_cpf:'',
    observacoes:'',
  })

  useEffect(() => {
    if (!c) return
    setForm((f: any) => ({
      ...f,
      data_inicio:c.data_inicio || '',data_termino:c.data_termino || '',
      periodo_meses:c.periodo_meses ?? 12,valor_aluguel:c.valor_aluguel ?? '',
      banco:c.banco || '',agencia:c.agencia || '',tipo_conta:c.tipo_conta || 'CORRENTE',
      numero_conta:c.numero_conta || '',dia_vencimento:c.dia_vencimento ?? 5,
      primeiro_pagamento:c.primeiro_pagamento || '',
      testemunha1_nome:c.testemunha1_nome || '',testemunha1_cpf:c.testemunha1_cpf || '',
      testemunha2_nome:c.testemunha2_nome || '',testemunha2_cpf:c.testemunha2_cpf || '',
      observacoes:c.observacoes || '',
    }))
  }, [c])

  const s = (k: string, v: string | number) => {
    setError(null); setOk(false)
    setForm((f: any) => ({ ...f, [k]: v }))
  }

  const handleSave = async () => {
    setSaving(true); setError(null); setOk(false)
    const sb = createClient() as any
    const { data: { user } } = await sb.auth.getUser()
    const userId = user?.id

    if (form.imovel_municipio?.trim() && form.imovel_estado) {
      await sb.rpc('garantir_municipio', { p_nome: form.imovel_municipio, p_uf: form.imovel_estado, p_usuario: userId })
    }

    const { error: updErr } = await sb.from('contratos').update({
      data_inicio:form.data_inicio,
      data_termino:form.data_termino,
      periodo_meses:Number(form.periodo_meses),
      valor_aluguel:Number(form.valor_aluguel),
      banco:form.banco,agencia:form.agencia,
      tipo_conta:form.tipo_conta,numero_conta:form.numero_conta,
      dia_vencimento:Number(form.dia_vencimento),
      primeiro_pagamento:form.primeiro_pagamento || null,
      testemunha1_nome:form.testemunha1_nome,testemunha1_cpf:form.testemunha1_cpf,
      testemunha2_nome:form.testemunha2_nome || null,testemunha2_cpf:form.testemunha2_cpf || null,
      observacoes:form.observacoes || null,
    }).eq('id', id)

    setSaving(false)
    if (updErr) { setError(updErr.message || 'Erro ao salvar contrato.'); return }
    setOk(true)
    setTimeout(() => router.push(`/contratos/${id}`), 700)
  }

  if (loading) return <div className="p-10 flex items-center justify-center h-64"><span className="w-8 h-8 border-2 border-verde/30 border-t-verde rounded-full animate-spin"/></div>
  if (!c) return <div className="p-10 text-gray-400">Contrato não encontrado.</div>

  return (
    <div className="p-10">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-400 mb-3">
              <a href="/contratos" className="hover:text-verde">Contratos</a><span>/</span>
              <a href={`/contratos/${id}`} className="hover:text-verde">{c.numero}</a><span>/</span>
              <span className="text-gray-700 font-medium">Editar</span>
            </div>
            <h1 className="font-serif text-4xl text-gray-900">Editar Contrato</h1>
            <p className="text-sm text-gray-400 mt-1">Ajuste os dados do contrato <span className="font-mono">{c.numero}</span></p>
          </div>
          <img src="/images/logogrupo.png" alt="Grupo RB" className="h-[35px] w-auto object-contain" />
        </div>
      </div>

      {error && <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">{error}</div>}
      {ok && <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl text-sm text-green-700 flex items-center gap-2"><CheckCircle2 size={16}/> Contrato atualizado com sucesso.</div>}

      <div className="space-y-6">
        <Sec title="Período e Valores" icon="📅">
          <div className="grid grid-cols-4 gap-5">
            <InputText label="Início" type="date" value={form.data_inicio} onChange={(v: any)=>s('data_inicio',v)} />
            <InputText label="Término" type="date" value={form.data_termino} onChange={(v: any)=>s('data_termino',v)} />
            <InputNum label="Período (meses)" value={form.periodo_meses} onChange={(v: any)=>s('periodo_meses',v)} />
            <InputNum label="Valor Aluguel (R$)" step="0.01" value={form.valor_aluguel} onChange={(v: any)=>s('valor_aluguel',v)} />
            <div className="flex flex-col gap-1.5"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Dia Vencimento</label><select value={form.dia_vencimento} onChange={(e: any)=>s('dia_vencimento',Number(e.target.value))} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 bg-white"><option value={5}>05</option><option value={10}>10</option></select></div>
            <InputText label="1º Pagamento" type="date" value={form.primeiro_pagamento} onChange={(v: any)=>s('primeiro_pagamento',v)} />
          </div>
        </Sec>

        <Sec title="Dados Bancários" icon="🏦">
          <div className="grid grid-cols-4 gap-5">
            <div className="col-span-2 flex flex-col gap-1.5"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Banco</label><select value={form.banco} onChange={(e: any)=>s('banco',e.target.value)} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 bg-white"><option value="">Selecione...</option>{BANCOS.map(b=><option key={b}>{b}</option>)}</select></div>
            <InputText label="Agência" value={form.agencia} onChange={(v: any)=>s('agencia',v)} />
            <div className="flex flex-col gap-1.5"><label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Tipo Conta</label><select value={form.tipo_conta} onChange={(e: any)=>s('tipo_conta',e.target.value)} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 bg-white"><option value="CORRENTE">Conta Corrente</option><option value="POUPANCA">Conta Poupança</option></select></div>
            <div className="col-span-2"><InputText label="Número da Conta" value={form.numero_conta} onChange={(v: any)=>s('numero_conta',v)} /></div>
          </div>
        </Sec>

        <Sec title="Testemunhas" icon="✍️">
          <div className="grid grid-cols-2 gap-5">
            <InputCpfCnpj label="CPF Testemunha 1" value={form.testemunha1_cpf} onChange={(v: any)=>s('testemunha1_cpf',v)} />
            <InputText label="Nome Testemunha 1" value={form.testemunha1_nome} onChange={(v: any)=>s('testemunha1_nome',v)} />
            <InputCpfCnpj label="CPF Testemunha 2" value={form.testemunha2_cpf} onChange={(v: any)=>s('testemunha2_cpf',v)} />
            <InputText label="Nome Testemunha 2" value={form.testemunha2_nome} onChange={(v: any)=>s('testemunha2_nome',v)} />
          </div>
        </Sec>

        <Sec title="Observações" icon="📝">
          <textarea value={form.observacoes} onChange={(e: any)=>s('observacoes',e.target.value)} rows={4} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 bg-white resize-none" placeholder="Observações gerais do contrato" />
        </Sec>

        <div className="flex items-center justify-between pt-2">
          <button onClick={()=>router.push(`/contratos/${id}`)} className="px-5 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200 transition">Cancelar</button>
          <button onClick={handleSave} disabled={saving} className="px-5 py-2.5 bg-verde text-white rounded-xl text-sm font-semibold hover:bg-verde-medio transition disabled:opacity-50 flex items-center gap-2">
            {saving && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>}
            ✓ Salvar Alterações
          </button>
        </div>
      </div>
    </div>
  )
}
