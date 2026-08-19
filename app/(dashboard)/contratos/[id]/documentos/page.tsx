'use client'
import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import { ContratoTabs } from '@/components/documentos/ContratoTabs'
import DocumentoExplorer from '@/components/documentos/DocumentoExplorer'
import DocumentoPanel from '@/components/documentos/DocumentoPanel'
import DocumentoForm from '@/components/documentos/DocumentoForm'
import type { DocumentoContrato, HistoricoDocumento } from '@/lib/documentos/types'

export default function DocumentosContratoPage() {
  const { id } = useParams<{ id: string }>()
  const [documentos, setDocumentos] = useState<DocumentoContrato[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<
    (DocumentoContrato & { historico?: HistoricoDocumento[]; template?: any | null }) | null
  >(null)
  const [loadingSelected, setLoadingSelected] = useState(false)
  const [formAberto, setFormAberto] = useState(false)
  const [docEditando, setDocEditando] = useState<DocumentoContrato | null>(null)

  const fetchDocumentos = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/documentos?contratoId=${id}`)
      const json = await res.json()
      setDocumentos(json.documentos ?? [])
    } catch {
      setDocumentos([])
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchDocumentos()
  }, [fetchDocumentos])

  const selecionar = useCallback(async (d: DocumentoContrato) => {
    setSelected(null)
    setLoadingSelected(true)
    try {
      const res = await fetch(`/api/documentos/${d.id}`)
      const json = await res.json()
      const merged = json.documento ?? null
      if (merged) {
        merged.historico = json.historico ?? []
        merged.template = json.template ?? null
      }
      setSelected(merged)
    } catch {
      setSelected(null)
    } finally {
      setLoadingSelected(false)
    }
  }, [])

  const handleCriarPadroes = async () => {
    if (!confirm('Criar documentos padrão (Contrato, Termos e Laudos) para este contrato?')) return
    try {
      const res = await fetch('/api/documentos/padroes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contratoId: id }),
      })
      const json = await res.json()
      if (json.error) return alert(json.error)
      await fetchDocumentos()
      alert(`${json.criados ?? 0} documento(s) criado(s), ${json.existentes ?? 0} já existia(m).`)
    } catch (error) {
      console.error(error)
      alert('Não foi possível criar os documentos padrão.')
    }
  }

  const handleEditar = useCallback(() => {
    setDocEditando(selected)
    setFormAberto(true)
  }, [selected])

  const reload = useCallback(async () => {
    await fetchDocumentos()
    if (selected) await selecionar(selected)
  }, [fetchDocumentos, selected, selecionar])

  const handleSave = async (dados: any) => {
    try {
      const url = docEditando ? `/api/documentos/${docEditando.id}` : '/api/documentos'
      const method = docEditando ? 'PUT' : 'POST'
      const body = docEditando ? dados : { contrato_id: id, ...dados }
      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      setFormAberto(false)
      setDocEditando(null)
      await fetchDocumentos()
    } catch (error) {
      console.error('Erro ao salvar documento:', error)
    }
  }

  const handleGerarDocx = async () => {
    if (!selected) return
    await fetch(`/api/documentos/${selected.id}/gerar`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ formato: 'docx' }) })
    await reload()
  }
  const handleGerarPdf = async () => {
    if (!selected) return
    await fetch(`/api/documentos/${selected.id}/gerar`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ formato: 'pdf' }) })
    await reload()
  }
  const handleExcluir = async () => {
    if (!selected || !confirm(`Excluir "${selected.titulo}"?`)) return
    await fetch(`/api/documentos/${selected.id}`, { method: 'DELETE' })
    setSelected(null)
    await fetchDocumentos()
  }

  return (
    <div className="p-10 h-[calc(100vh-160px)]">
      <ContratoTabs contratoId={id} />

      <div className="flex h-full gap-6">
        <aside className="w-2/5 min-w-[300px] flex flex-col">
          <DocumentoExplorer
            documentos={documentos}
            loading={loading}
            onSelect={selecionar}
            selectedId={selected?.id ?? null}
            onCriarPadroes={handleCriarPadroes}
            contratoId={id as string}
          />
        </aside>

        <main className="flex-1 overflow-y-auto">
          <DocumentoPanel
            documento={selected}
            loading={loadingSelected}
            onGerarDocx={handleGerarDocx}
            onGerarPdf={handleGerarPdf}
            onExcluir={handleExcluir}
          />
        </main>
      </div>

        <DocumentoForm
          aberto={formAberto}
          onClose={() => { setFormAberto(false); setDocEditando(null) }}
          onSave={handleSave}
          documento={docEditando}
        />
    </div>
  )
}
