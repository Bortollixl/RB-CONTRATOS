'use client'
import { useState, useEffect } from 'react'
import { X, Save, FileText } from 'lucide-react'
import { TIPOS_DOCUMENTO } from '@/lib/documentos/constants'
import type { TipoDocumento, DocumentoContrato } from '@/lib/documentos/types'

const ic = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition bg-white"

interface Props {
  aberto: boolean
  onClose: () => void
  onSave: (data: any) => Promise<void>
  documento?: DocumentoContrato | null
}

export default function DocumentoForm({ aberto, onClose, onSave, documento }: Props) {
  const [tipo, setTipo] = useState<TipoDocumento | ''>((documento as any)?.tipo_documento ?? '')
  const [titulo, setTitulo] = useState((documento as any)?.titulo ?? '')
  const [observacoes, setObservacoes] = useState((documento as any)?.observacoes ?? '')
  const [dataEmissao, setDataEmissao] = useState(((documento as any)?.data_emissao ?? '').slice(0, 10))
  const [dataAssinatura, setDataAssinatura] = useState(((documento as any)?.data_assinatura ?? '').slice(0, 10))
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (documento) {
      setTipo((documento as any).tipo_documento ?? '')
      setTitulo((documento as any).titulo ?? '')
      setObservacoes((documento as any).observacoes ?? '')
      setDataEmissao(((documento as any).data_emissao ?? '').slice(0, 10))
      setDataAssinatura(((documento as any).data_assinatura ?? '').slice(0, 10))
    }
  }, [documento])

  const handleSubmit = async () => {
    if (!tipo) return alert('Selecione o tipo de documento.')
    if (!titulo.trim()) return alert('Informe o título do documento.')
    setSaving(true)
    const dados = {
      tipo_documento: tipo as TipoDocumento,
      titulo: titulo.trim(),
      data_emissao: dataEmissao || undefined,
      data_assinatura: dataAssinatura || undefined,
      observacoes: observacoes || null,
    }
    try {
      await onSave(dados)
    } finally {
      setSaving(false)
    }
  }

  if (!aberto) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div className="bg-gray-50 border border-gray-200 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between bg-verde px-7 py-5 text-white rounded-t-2xl">
          <h2 className="font-semibold text-[16px] flex items-center gap-2">
            <FileText size={18} />
            {documento ? 'Editar Documento' : 'Novo Documento'}
          </h2>
          <button onClick={onClose} className="p-1.5 hover:bg-verde-medio/20 rounded-lg transition">
            <X size={18} />
          </button>
        </div>

        <div className="p-7 space-y-6">
          {!documento && (
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Tipo de Documento</label>
              <select
                value={tipo}
                onChange={(e) => setTipo(e.target.value as TipoDocumento)}
                className={`${ic} ${!tipo ? 'border-gray-300' : ''}`}
              >
                <option value="">Selecione um tipo…</option>
                {Object.values(TIPOS_DOCUMENTO).map((t) => (
                  <option key={t.tipo} value={t.tipo}>
                    {t.icone} {t.label}
                  </option>
                ))}
              </select>
              {tipo && <p className="text-[12px] text-gray-500 mt-1">{TIPOS_DOCUMENTO[tipo as TipoDocumento]?.descricao}</p>}
            </div>
          )}

          <div className="grid grid-cols-2 gap-5">
            <div className="col-span-2 flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Título</label>
              <input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ex: Contrato Principal, Aditivo 01..." className={ic} />
            </div>
            {documento && (
              <div className="col-span-2">
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Tipo (fixo)</label>
                <div className="mt-1 px-3.5 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-sm flex items-center gap-2">
                  <span>{TIPOS_DOCUMENTO[tipo as TipoDocumento]?.icone}</span>
                  <span className="font-medium">{TIPOS_DOCUMENTO[tipo as TipoDocumento]?.label}</span>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Data de Emissão</label>
              <input type="date" value={dataEmissao} onChange={(e) => setDataEmissao(e.target.value)} className={ic} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Data de Assinatura</label>
              <input type="date" value={dataAssinatura} onChange={(e) => setDataAssinatura(e.target.value)} className={ic} />
            </div>

            <div className="col-span-2 flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Observações</label>
              <textarea rows={3} value={observacoes} onChange={(e) => setObservacoes(e.target.value)} placeholder="Observações gerais..." className={`${ic} resize-none`} />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 p-5 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
          <button onClick={onClose} className="px-5 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200 transition">Cancelar</button>
          <button
            onClick={handleSubmit}
            disabled={saving || !tipo || !titulo.trim()}
            className="px-5 py-2.5 bg-verde text-white rounded-xl text-sm font-semibold hover:bg-verde-medio transition disabled:opacity-50 flex items-center gap-2"
          >
            {saving && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            <Save size={15} /> {documento ? 'Atualizar' : 'Criar'} Documento
          </button>
        </div>
      </div>
    </div>
  )
}
