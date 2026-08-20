'use client'
import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useContratos, useLocadoresSearch } from '@/hooks'
import { usePermissions } from '@/hooks/usePermissions'
import { createClient } from '@/lib/supabase/client'
import type { Database } from '@/types/database.types'
import { FileText, X, Save, Search, ChevronDown, UserCheck, Building2 } from 'lucide-react'
import { formatDocumento, formatCPF, formatCNPJ, formatCEP } from '@/lib/utils/formatters'
import { TIPOS_DOCUMENTO } from '@/lib/documentos/constants'

type TipoAditivo = Database['public']['Enums']['tipo_aditivo_enum']
type StatusAditivo = Database['public']['Enums']['status_aditivo_enum']

const TIPOS_ADITIVO: { tipo: TipoAditivo; label: string; icone: string; descricao: string }[] = [
  { tipo: 'RECIBO_QUITACAO', label: 'Recibo de Quitação (Pagamento Extra)', icone: '✅', descricao: 'Registra pagamento extra e quitação parcial.' },
  { tipo: 'ALTERACAO_CONTA', label: 'Alteração de Conta', icone: '🏦', descricao: 'Altera dados bancários do locador.' },
  { tipo: 'ALTERACAO_ENDERECO', label: 'Alteração de Endereço - Objeto de Locação', icone: '📍', descricao: 'Altera o endereço do imóvel locado.' },
  { tipo: 'ALTERACAO_CNPJ_INCORPORACAO', label: 'Alteração de CNPJ - Incorporação', icone: '🏢', descricao: 'Registra alteração de CNPJ por incorporação.' },
]

const STATUS_ADITIVO: Record<StatusAditivo, { label: string; cls: string; icone: string }> = {
  pendente: { label: 'Pendente', cls: 'bg-yellow-100 text-yellow-700', icone: '⏳' },
  assinado: { label: 'Assinado', cls: 'bg-green-100 text-green-700', icone: '✅' },
  cancelado: { label: 'Cancelado', cls: 'bg-red-100 text-red-700', icone: '🚫' },
}

const ufs = ['AC','AL','AM','AP','BA','CE','DF','ES','GO','MA','MG','MS','MT','PA','PB','PE','PI','PR','RJ','RN','RO','RR','RS','SC','SE','SP','TO']

const ic = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition bg-white"

const clean = (v: any) => (v === '' || v === null || v === undefined ? null : v)
const toNum = (v: any) => (v === '' || v === null || v === undefined ? null : Number(v))

function SectionTitle({ children, icon }: { children: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      {icon && <span className="text-lg">{icon}</span>}
      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide">{children}</h3>
    </div>
  )
}

export default function NovoAditivoPage() {
  const router = useRouter()
  const { isJosinei, isFernanda, isGabriel, loading: permLoading } = usePermissions()
  const { contratos, loading: contratosLoading } = useContratos({})
  const { locadores, loading: locadoresLoading } = useLocadoresSearch()

  useEffect(() => {
    if (!permLoading && !isJosinei && !isFernanda && !isGabriel) {
      router.push('/aditivos')
    }
  }, [isJosinei, isFernanda, isGabriel, permLoading, router])

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState<any>({
    contrato_id: '',
    tipo_aditivo: '' as TipoAditivo | '',
    data_aditivo: new Date().toISOString().split('T')[0],
    descricao: '',
    numero_aditivo: '' as Database['public']['Enums']['numero_contrato_enum'] | '',
    status: 'pendente' as StatusAditivo,
    valor_devido: '',
    data_de: '',
    data_ate: '',
    novo_banco: '',
    nova_agencia: '',
    nova_conta: '',
    novo_tipo_conta: '' as Database['public']['Enums']['tipo_conta_enum'] | '',
    titular_conta: '',
    cpf_cnpj_titular: '',
    endereco_cep: '',
    endereco_logradouro: '',
    endereco_numero: '',
    endereco_complemento: '',
    endereco_bairro: '',
    endereco_municipio: '',
    endereco_estado: '',
    cnpj_atual: '',
    novo_cnpj: '',
    razao_social_atual: '',
    razao_social_nova: '',
    dados_incorporacao: '',
    testemunha1_nome: '',
    testemunha1_cpf: '',
    testemunha2_nome: '',
    testemunha2_cpf: '',
  })

  const contratoSelecionado = useMemo(
    () => contratos.find((c: any) => c.id === form.contrato_id),
    [contratos, form.contrato_id]
  )

  const s = (key: string, value: any) => setForm((f: any) => ({ ...f, [key]: value }))

  const handleSave = async () => {
    setError('')
    if (!form.contrato_id) { setError('Selecione um contrato.'); return }
    if (!form.tipo_aditivo) { setError('Selecione o tipo de aditivo.'); return }
    if (!form.data_aditivo) { setError('Informe a data do aditivo.'); return }

    setSaving(true)
    try {
      const sb = createClient()
      const payload: Database['public']['Tables']['aditivos']['Insert'] = {
        contrato_id: form.contrato_id,
        tipo_aditivo: form.tipo_aditivo as TipoAditivo,
        data_aditivo: form.data_aditivo,
        descricao: clean(form.descricao),
        numero_aditivo: clean(form.numero_aditivo) as Database['public']['Enums']['numero_contrato_enum'] | null,
        status: (form.status || 'pendente') as StatusAditivo,
        valor_devido: toNum(form.valor_devido),
        data_de: clean(form.data_de),
        data_ate: clean(form.data_ate),
        novo_banco: clean(form.novo_banco),
        nova_agencia: clean(form.nova_agencia),
        nova_conta: clean(form.nova_conta),
        novo_tipo_conta: clean(form.novo_tipo_conta) as Database['public']['Enums']['tipo_conta_enum'] | null,
        titular_conta: clean(form.titular_conta),
        cpf_cnpj_titular: clean(form.cpf_cnpj_titular),
        endereco_cep: clean(form.endereco_cep),
        endereco_logradouro: clean(form.endereco_logradouro),
        endereco_numero: clean(form.endereco_numero),
        endereco_complemento: clean(form.endereco_complemento),
        endereco_bairro: clean(form.endereco_bairro),
        endereco_municipio: clean(form.endereco_municipio),
        endereco_estado: clean(form.endereco_estado),
        cnpj_atual: clean(form.cnpj_atual),
        razao_social_atual: clean(form.razao_social_atual),
        razao_social_nova: clean(form.razao_social_nova),
        dados_incorporacao: clean(form.dados_incorporacao),
        testemunha1_nome: clean(form.testemunha1_nome),
        testemunha1_cpf: clean(form.testemunha1_cpf),
        testemunha2_nome: clean(form.testemunha2_nome),
        testemunha2_cpf: clean(form.testemunha2_cpf),
      }

      const { error: insErr, data: aditivoCriado } = await sb.from('aditivos').insert(payload).select().single()
      if (insErr) {
        console.error('[Aditivo] Falha ao criar aditivo:', insErr)
        setError(JSON.stringify(insErr))
        setSaving(false)
        return
      }

      const tipoDoc = form.tipo_aditivo as TipoAditivo
      const cfg = TIPOS_DOCUMENTO[tipoDoc as any]
      const tituloDoc = `${cfg?.label ?? tipoDoc}${form.numero_aditivo ? ' #' + form.numero_aditivo : ''}`

      await fetch('/api/documentos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contrato_id: form.contrato_id,
          tipo_documento: tipoDoc,
          titulo: tituloDoc,
          data_emissao: form.data_aditivo,
          observacoes: form.descricao ?? null,
        }),
      }).catch((e) => {
        console.error('[Aditivo] Falha ao criar documento automaticamente:', e)
      })

      router.push('/aditivos')
    } catch (err: any) {
      console.error('[Aditivo] Erro inesperado:', err)
      setError(err.message || 'Erro ao salvar aditivo.')
      setSaving(false)
    }
  }

  const tipo = form.tipo_aditivo as TipoAditivo | ''
  const mostraRecibo = tipo === 'RECIBO_QUITACAO'
  const mostraBanco = tipo === 'ALTERACAO_CONTA'
  const mostraEndereco = tipo === 'ALTERACAO_ENDERECO'
  const mostraCnpj = tipo === 'ALTERACAO_CNPJ_INCORPORACAO'
  const mostraTestemunhas = ['RECIBO_QUITACAO', 'ALTERACAO_CONTA', 'ALTERACAO_ENDERECO', 'ALTERACAO_CNPJ_INCORPORACAO'].includes(tipo as string)

  return (
    <div className="p-10">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="font-serif text-4xl text-gray-900">Aditivos de Contrato</h1>
          <p className="text-sm text-gray-400 mt-1">Gerencie alterações e eventos relacionados aos contratos.</p>
        </div>
        <button onClick={() => router.back()} className="inline-flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-50 transition">
          Voltar
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-7 py-5 border-b border-gray-100 flex items-center justify-between">
          <span className="text-[15px] font-semibold text-gray-900">Novo Aditivo</span>
          {contratoSelecionado && (
            <span className="text-xs text-gray-500">
              Contrato: <span className="font-semibold text-gray-700">{contratoSelecionado.numero}</span> — {contratoSelecionado.locador_nome}
            </span>
          )}
        </div>

        <div className="p-7 space-y-6">
          {error && <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">{error}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Contrato</label>
              <div className="relative">
                <select
                  value={form.contrato_id}
                  onChange={(e) => s('contrato_id', e.target.value)}
                  className={ic}
                >
                  <option value="">Selecione um contrato…</option>
                  {contratos.map((c: any) => (
                    <option key={c.id} value={c.id}>
                      {c.numero} — {c.locador_nome}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Tipo de Aditivo</label>
              <select
                value={form.tipo_aditivo}
                onChange={(e) => s('tipo_aditivo', e.target.value)}
                className={ic}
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

            <div className="md:col-span-2 flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Descrição</label>
              <textarea rows={3} value={form.descricao} onChange={(e) => s('descricao', e.target.value)} placeholder="Descrição do aditivo..." className={`${ic} resize-none`} />
            </div>
          </div>

          {mostraRecibo && (
            <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
              <SectionTitle icon="✅">Recibo de Quitação (Pagamento Extra)</SectionTitle>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Valor Devido (R$)</label>
                  <input type="number" step="0.01" value={form.valor_devido} onChange={(e) => s('valor_devido', e.target.value)} placeholder="0,00" className={ic} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Do Dia</label>
                  <input type="date" value={form.data_de} onChange={(e) => s('data_de', e.target.value)} className={ic} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Ao Dia</label>
                  <input type="date" value={form.data_ate} onChange={(e) => s('data_ate', e.target.value)} className={ic} />
                </div>
              </div>
            </div>
          )}

          {mostraBanco && (
            <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
              <SectionTitle icon="🏦">Dados da Nova Conta</SectionTitle>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Banco</label>
                  <input value={form.novo_banco} onChange={(e) => s('novo_banco', e.target.value)} placeholder="Nome do banco" className={ic} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Agência</label>
                  <input value={form.nova_agencia} onChange={(e) => s('nova_agencia', e.target.value)} placeholder="Agência" className={ic} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Conta</label>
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
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Titular da Conta</label>
                  <input value={form.titular_conta} onChange={(e) => s('titular_conta', e.target.value)} placeholder="Nome do titular" className={ic} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">CPF / CNPJ do Titular</label>
                  <input value={form.cpf_cnpj_titular} onChange={(e) => s('cpf_cnpj_titular', e.target.value)} placeholder="000.000.000-00" className={ic} />
                </div>
              </div>
            </div>
          )}

          {mostraEndereco && (
            <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
              <SectionTitle icon="📍">Novo Endereço do Objeto de Locação</SectionTitle>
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
                    {ufs.map((u) => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {mostraCnpj && (
            <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
              <SectionTitle icon="🏢">Dados da Incorporação</SectionTitle>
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
            <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
              <SectionTitle icon="📝">Testemunhas</SectionTitle>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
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
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 p-5 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
          <button onClick={() => router.back()} className="px-5 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 transition">Cancelar</button>
          <button
            onClick={handleSave}
            disabled={saving || !form.contrato_id || !form.tipo_aditivo || !form.data_aditivo}
            className="px-5 py-2.5 bg-verde text-white rounded-xl text-sm font-semibold hover:bg-verde-medio transition disabled:opacity-50 flex items-center gap-2"
          >
            {saving && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            <Save size={15} /> Criar Aditivo
          </button>
        </div>
      </div>
    </div>
  )
}
