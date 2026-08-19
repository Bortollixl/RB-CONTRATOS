'use client'
import { useState, useEffect } from 'react'
import { Upload, FileText, Eye } from 'lucide-react'
import { TemplatePreview } from './components/TemplatePreview'
import { TemplateUpload } from './components/TemplateUpload'

type Template = {
  id: string
  name: string
  file_name: string
  original_name: string
  mime_type: string
  size_bytes: number
  created_at: string
  updated_at: string
  created_by: string
  contract_id: string | null
  is_active: boolean
  storage_path: string
  tipo_documento: string | null
}

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [previewHtml, setPreviewHtml] = useState('')
  const [showPreview, setShowPreview] = useState(false)

  useEffect(() => {
    carregarTemplates()
  }, [])

  const carregarTemplates = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/templates')
      const json = await res.json()
      setTemplates(json.templates ?? [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const handlePreview = async () => {
    if (!selectedId) return
    setLoading(true)
    try {
      const res = await fetch(`/api/templates/${selectedId}/preview`)
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      setPreviewHtml(json.html)
      setShowPreview(true)
    } catch (e: any) {
      alert(e.message)
    } finally {
      setLoading(false)
    }
  }

  const handleUpload = async (file: File, name: string) => {
    setLoading(true)
    try {
      const form = new FormData()
      form.append('file', file)
      form.append('name', name)
      const res = await fetch('/api/templates', { method: 'POST', body: form })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Erro ao enviar template')
      }
      await carregarTemplates()
    } catch (e: any) {
      alert(e.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir este template?')) return
    setLoading(true)
    try {
      const res = await fetch(`/api/templates/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Erro ao excluir')
      }
      if (selectedId === id) {
        setSelectedId(null)
        setShowPreview(false)
        setPreviewHtml('')
      }
      await carregarTemplates()
    } catch (e: any) {
      alert(e.message)
    } finally {
      setLoading(false)
    }
  }

  const selectedTemplate = templates.find(t => t.id === selectedId)

  return (
    <div className="p-10">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="font-serif text-4xl text-gray-900">Templates DOCX</h1>
          <p className="text-sm text-gray-400 mt-1">Visualize os modelos e adicione novos templates.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="font-semibold text-sm text-gray-700 mb-4">Novo Template</h2>
            <TemplateUpload onUpload={handleUpload} disabled={loading} />
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="font-semibold text-sm text-gray-700 mb-4">Templates ({templates.length})</h2>
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {templates.map(t => (
                <div
                  key={t.id}
                  className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition ${selectedId === t.id ? 'border-verde bg-verde-suave' : 'border-gray-200 hover:border-gray-300'}`}
                  onClick={() => setSelectedId(t.id)}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText size={18} className={selectedId === t.id ? 'text-verde' : 'text-gray-400'} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{t.name || t.original_name}</p>
                      <p className="text-xs text-gray-400 truncate">{t.file_name}</p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(t.id) }}
                    className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition"
                    title="Excluir"
                  >
                    <Eye size={14} />
                  </button>
                </div>
              ))}
              {templates.length === 0 && (
                <p className="text-xs text-gray-400 text-center py-4">Nenhum template encontrado.</p>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {selectedTemplate ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-sm text-gray-700">{selectedTemplate.name || selectedTemplate.original_name}</h2>
                <button onClick={handlePreview} disabled={loading} className="inline-flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-xl text-xs font-semibold hover:bg-gray-50 transition disabled:opacity-50">
                  <Eye size={14} /> Visualizar Preview
                </button>
              </div>
              <TemplatePreview mappings={[]} />
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
              <FileText size={48} className="mx-auto text-gray-200 mb-4" />
              <p className="text-sm text-gray-400">Selecione um template para visualizar o preview.</p>
            </div>
          )}

          {showPreview && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-sm text-gray-700">Preview do Documento</h2>
                <button onClick={() => { setShowPreview(false); setPreviewHtml('') }} className="text-xs text-gray-400 hover:text-gray-600">Fechar</button>
              </div>
              <iframe srcDoc={previewHtml} className="w-full h-[600px] border border-gray-200 rounded-xl" title="Preview" />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
