'use client'
import { useState } from 'react'
import { Check, Plus, Trash2 } from 'lucide-react'

type Field = { dataSource: string; label: string; fields: { path: string; label: string }[] }

const AVAILABLE_FIELDS: Field[] = [
  { dataSource: 'contrato', label: 'Contrato', fields: [
    { path: 'numero', label: 'Número do Contrato' },
    { path: 'tipo_contrato', label: 'Tipo de Contrato' },
    { path: 'numero_contrato', label: 'Número do Contrato (Documento)' },
    { path: 'status', label: 'Status' },
    { path: 'data_inicio', label: 'Data de Início' },
    { path: 'data_termino', label: 'Data de Término' },
    { path: 'periodo_meses', label: 'Período (meses)' },
    { path: 'valor_aluguel', label: 'Valor do Aluguel' },
    { path: 'dia_vencimento', label: 'Dia de Vencimento' },
    { path: 'banco', label: 'Banco' },
    { path: 'agencia', label: 'Agência' },
    { path: 'numero_conta', label: 'Conta Corrente' },
    { path: 'tipo_conta', label: 'Tipo de Conta' },
    { path: 'dias_para_vencimento', label: 'Dias para Vencimento' },
  ]},
  { dataSource: 'locador', label: 'Locador', fields: [
    { path: 'locador_nome', label: 'Nome do Locador' },
    { path: 'locador_cpf_cnpj', label: 'CPF/CNPJ do Locador' },
    { path: 'locador_endereco', label: 'Endereço do Locador' },
    { path: 'locador_numero', label: 'Número do Endereço do Locador' },
    { path: 'locador_cep', label: 'CEP do Locador' },
    { path: 'locador_municipio', label: 'Município do Locador' },
    { path: 'locador_estado', label: 'UF do Locador' },
    { path: 'locador_email', label: 'Email do Locador' },
    { path: 'locador_telefone', label: 'Telefone do Locador' },
  ]},
  { dataSource: 'locatario', label: 'Locatário', fields: [
    { path: 'empresa_nome', label: 'Razão Social do Locatário' },
    { path: 'empresa_cnpj', label: 'CNPJ do Locatário' },
    { path: 'empresa_endereco', label: 'Endereço do Locatário' },
    { path: 'empresa_numero', label: 'Número do Endereço do Locatário' },
    { path: 'empresa_cep', label: 'CEP do Locatário' },
    { path: 'empresa_municipio', label: 'Município do Locatário' },
    { path: 'empresa_estado', label: 'UF do Locatário' },
  ]},
  { dataSource: 'imovel', label: 'Imóvel', fields: [
    { path: 'imovel_endereco', label: 'Endereço do Imóvel' },
    { path: 'imovel_numero', label: 'Número do Imóvel' },
    { path: 'imovel_municipio', label: 'Município do Imóvel' },
    { path: 'imovel_estado', label: 'Estado do Imóvel' },
    { path: 'imovel_cep', label: 'CEP do Imóvel' },
  ]},
  { dataSource: 'fazenda', label: 'Fazenda', fields: [
    { path: 'fazenda_nome', label: 'Nome da Fazenda' },
    { path: 'centro_custo', label: 'Centro de Custo' },
    { path: 'filial', label: 'Filial' },
  ]},
  { dataSource: 'assinatura', label: 'Assinatura', fields: [
    { path: 'imovel_municipio', label: 'Cidade da Assinatura' },
    { path: 'data_inicio', label: 'Data da Assinatura' },
  ]},
  { dataSource: 'testemunhas', label: 'Testemunhas', fields: [
    { path: 'testemunha1_nome', label: 'Nome Testemunha 1' },
    { path: 'testemunha1_cpf', label: 'CPF Testemunha 1' },
    { path: 'testemunha2_nome', label: 'Nome Testemunha 2' },
    { path: 'testemunha2_cpf', label: 'CPF Testemunha 2' },
  ]},
]

type Mapping = {
  templateVariable: string
  dataSource: string
  fieldPath: string
  label: string
  required: boolean
  defaultValue?: string
}

export function VariableMapping({ variables, mappings, onChange, templateId }: { variables: any[]; mappings: Mapping[]; onChange: (m: Mapping[]) => void; templateId: string }) {
  const [local, setLocal] = useState<Mapping[]>(mappings)
  const [saving, setSaving] = useState(false)
  const [autoMap, setAutoMap] = useState(false)

  useState(() => {
    setLocal(mappings)
  })

  const mappedVars = new Set(local.map(m => m.templateVariable))

  const handleAdd = (variableName: string) => {
    const newMapping: Mapping = {
      templateVariable: variableName,
      dataSource: '',
      fieldPath: '',
      label: '',
      required: false,
    }
    const next = [...local, newMapping]
    setLocal(next)
    onChange(next)
  }

  const handleUpdate = (index: number, field: keyof Mapping, value: any) => {
    const next = [...local]
    next[index] = { ...next[index], [field]: value }
    setLocal(next)
    onChange(next)
  }

  const handleRemove = (index: number) => {
    const next = local.filter((_, i) => i !== index)
    setLocal(next)
    onChange(next)
  }

  const handleAutoMap = async () => {
    setSaving(true)
    try {
      const res = await fetch(`/api/templates/${templateId}/auto-map`, { method: 'POST' })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      const next = json.mappings ?? []
      setLocal(next)
      onChange(next)
    } catch (e: any) {
      alert(e.message)
    } finally {
      setSaving(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch(`/api/templates/${templateId}/mappings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mappings: local }),
      })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Erro ao salvar mapeamentos')
      }
    } catch (e: any) {
      alert(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-gray-700">Variáveis do Template</h3>
          <p className="text-xs text-gray-400 mt-1">Mapeie as variáveis encontradas no DOCX para campos do sistema.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleAutoMap} disabled={saving || variables.length === 0} className="inline-flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-xl text-xs font-semibold hover:bg-gray-50 transition disabled:opacity-50">
            Auto Mapear
          </button>
          <button onClick={handleSave} disabled={saving} className="inline-flex items-center gap-2 bg-verde text-white px-4 py-2 rounded-xl text-xs font-semibold hover:bg-verde-medio transition disabled:opacity-50">
            Salvar Mapeamentos
          </button>
        </div>
      </div>

      {variables.length === 0 && (
        <div className="border border-gray-200 rounded-xl p-6 text-center">
          <p className="text-xs text-gray-400">Nenhuma variável encontrada no template.</p>
        </div>
      )}

      <div className="space-y-3">
        {variables.map((v) => {
          const mapping = local.find(m => m.templateVariable === v.name)
          const isMapped = !!mapping
          return (
            <div key={v.name} className={`border rounded-xl p-4 transition ${isMapped ? 'border-verde bg-verde-suave' : 'border-gray-200'}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-mono font-semibold text-gray-800">{`{{${v.name}}}`}</span>
                  {isMapped && <Check size={14} className="text-verde" />}
                </div>
                {!isMapped && (
                  <button onClick={() => handleAdd(v.name)} className="inline-flex items-center gap-1 text-xs text-verde font-semibold hover:underline">
                    <Plus size={12} /> Mapear
                  </button>
                )}
              </div>

              {mapping && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Fonte de Dados</label>
                    <select
                      value={mapping.dataSource}
                      onChange={(e) => handleUpdate(local.indexOf(mapping), 'dataSource', e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-verde-claro transition bg-white"
                    >
                      <option value="">Selecione…</option>
                      {AVAILABLE_FIELDS.map(f => (
                        <option key={f.dataSource} value={f.dataSource}>{f.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Campo</label>
                    <select
                      value={mapping.fieldPath}
                      onChange={(e) => handleUpdate(local.indexOf(mapping), 'fieldPath', e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-verde-claro transition bg-white"
                    >
                      <option value="">Selecione…</option>
                      {AVAILABLE_FIELDS.find(f => f.dataSource === mapping.dataSource)?.fields.map(field => (
                        <option key={field.path} value={field.path}>{field.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Rótulo</label>
                    <input
                      type="text"
                      value={mapping.label}
                      onChange={(e) => handleUpdate(local.indexOf(mapping), 'label', e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-verde-claro transition bg-white"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Valor Padrão</label>
                    <input
                      type="text"
                      value={mapping.defaultValue || ''}
                      onChange={(e) => handleUpdate(local.indexOf(mapping), 'defaultValue', e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-verde-claro transition bg-white"
                    />
                  </div>
                  <div className="flex items-end">
                    <button onClick={() => handleRemove(local.indexOf(mapping))} className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
