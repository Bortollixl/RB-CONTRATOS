'use client'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { FileText, Search } from 'lucide-react'
import { TIPOS_DOCUMENTO, STATUS_DOCUMENTO } from '@/lib/documentos/constants'
import type { TipoDocumento, DocumentoContrato } from '@/lib/documentos/types'

interface Props {
  documentos: DocumentoContrato[]
  loading: boolean
  onSelect: (doc: DocumentoContrato) => void
  selectedId: string | null
  onCriarPadroes: () => void
  contratoId?: string
}

const GRUPOS: { id: string; label: string; icone: string; tipos: TipoDocumento[] }[] = [
  { id: 'principais', label: 'Documentos Principais', icone: '📋', tipos: ['CONTRATO', 'TERMO_RESPONSABILIDADE', 'TERMO_ENCERRAMENTO'] },
  { id: 'laudos', label: 'Laudos de Vistoria', icone: '🔍', tipos: ['LAUDO_ENTRADA'] },
  { id: 'aditivos', label: 'Aditivos', icone: '✏️', tipos: ['ADITIVO_PRAZO', 'ADITIVO_VALOR', 'ADITIVO_REAJUSTE', 'ADITIVO_ALTERACAO', 'RECIBO_QUITACAO', 'ALTERACAO_CONTA', 'ALTERACAO_ENDERECO', 'ALTERACAO_CNPJ_INCORPORACAO'] },
  { id: 'outros', label: 'Outros Documentos', icone: '📎', tipos: ['OUTROS'] },
]

export default function DocumentoExplorer({ documentos, loading, onSelect, selectedId, onCriarPadroes, contratoId }: Props) {
  const [search, setSearch] = useState('')
  const [aberto, setAberto] = useState<Record<string, boolean>>({})

  useEffect(() => {
    const inicial: Record<string, boolean> = {}
    GRUPOS.forEach((g) => { inicial[g.id] = true })
    setAberto(inicial)
  }, [])

  const toggle = (id: string) => setAberto((a) => ({ ...a, [id]: !a[id] }))

  const documentosFiltrados = search.trim()
    ? documentos.filter((d) =>
        `${d.titulo ?? ''} ${d.numero ?? ''} ${TIPOS_DOCUMENTO[d.tipo_documento]?.label ?? ''}`
          .toLowerCase()
          .includes(search.toLowerCase())
      )
    : documentos

  const docPorGrupo = useCallback((tipos: TipoDocumento[]) =>
    documentosFiltrados.filter((d) => tipos.includes(d.tipo_documento))
  , [documentosFiltrados])

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-5 no-print">
        <h2 className="font-serif text-2xl text-gray-900">Documentos do Contrato</h2>
        <div className="flex items-center gap-2">
          {contratoId && (
            <Link href={`/gerador?contratoId=${contratoId}`} className="inline-flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-gray-50 transition shadow-sm">
              <FileText size={15}/> Gerar Documento
            </Link>
          )}
          <button
            onClick={onCriarPadroes}
            className="inline-flex items-center gap-2 bg-verde text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-verde-medio transition shadow-sm"
            title="Criar os documentos padrão deste contrato (Contrato, Termos, Laudos)"
          >
            Documentos Padrão
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 mb-4">
        <Search size={14} className="text-gray-400 shrink-0" />
        <input
          type="text"
          placeholder="Buscar documentos..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-transparent text-sm outline-none w-full placeholder:text-gray-400"
        />
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-2">
        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-4 bg-gray-100 rounded animate-pulse" />
            ))}
          </div>
        ) : documentosFiltrados.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            <FileText size={36} className="mx-auto mb-3 opacity-20" />
            <p className="text-sm">Nenhum documento vinculado.</p>
            <p className="text-xs mt-1">Clique em "Documentos Padrão" para criar os documentos do contrato.</p>
          </div>
        ) : (
          GRUPOS.map((g) => {
            const docs = docPorGrupo(g.tipos)
            if (docs.length === 0) return null
            return (
              <div key={g.id} className="border border-gray-100 rounded-xl bg-white shadow-sm">
                <div
                  className="flex items-center gap-2 px-4 py-2.5 cursor-pointer select-none hover:bg-gray-50 rounded-t-xl"
                  onClick={() => toggle(g.id)}
                >
                  <span className="text-lg">{aberto[g.id] ? '📂' : '📁'}</span>
                  <span className="font-semibold text-sm text-gray-700">{g.label}</span>
                  <span className="ml-auto text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{docs.length}</span>
                </div>
                {aberto[g.id] && (
                  <div className="px-2 py-1 border-t border-gray-100">
                    {docs.map((d) => (
                      <DocumentoItem
                        key={d.id}
                        documento={d}
                        selecionado={selectedId === d.id}
                        onSelect={() => onSelect(d)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      <div className="mt-4 text-[10px] text-gray-400 text-center">
        {documentos.length} documento{documentos.length !== 1 ? 's' : ''} vinculado{documentos.length !== 1 ? 's' : ''}
      </div>
    </div>
  )
}

function DocumentoItem({ documento, selecionado, onSelect }: { documento: DocumentoContrato; selecionado: boolean; onSelect: () => void }) {
  const cfg = TIPOS_DOCUMENTO[documento.tipo_documento]
  const status = STATUS_DOCUMENTO[documento.status]
  return (
    <div
      onClick={onSelect}
      className={`flex items-center gap-3 px-4 py-2.5 rounded-xl cursor-pointer transition group ${
        selecionado ? 'bg-verde-suave border border-verde/30' : 'hover:bg-gray-50 border border-transparent'
      }`}
    >
      <span className="text-xl shrink-0">{cfg?.icone ?? '📄'}</span>
      <div className="flex-1 min-w-0">
        <p className={`font-medium text-sm truncate ${selecionado ? 'text-verde' : 'text-gray-800'}`}>{documento.titulo}</p>
        <div className="flex items-center gap-2 mt-0.5">
          {documento.numero && <span className="text-xs text-gray-400 font-mono">#{documento.numero}</span>}
          {documento.versao > 1 && <span className="text-xs text-gray-400">v{documento.versao}</span>}
          <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold ${status?.cls ?? 'bg-gray-100 text-gray-500'}`}>
            {status?.label ?? documento.status}
          </span>
        </div>
      </div>
      <FileText size={14} className="text-gray-300 group-hover:text-verde transition" />
    </div>
  )
}
