'use client'
import { useState } from 'react'
import { Upload } from 'lucide-react'

export function TemplateUpload({ onUpload, disabled }: { onUpload: (file: File, name: string) => void; disabled: boolean }) {
  const [dragOver, setDragOver] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [name, setName] = useState('')

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f && f.name.endsWith('.docx')) {
      setFile(f)
      setName(f.name.replace(/\.docx$/i, ''))
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) {
      setFile(f)
      setName(f.name.replace(/\.docx$/i, ''))
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) return
    onUpload(file, name || file.name)
    setFile(null)
    setName('')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition ${dragOver ? 'border-verde bg-verde-suave' : 'border-gray-200 hover:border-gray-300'}`}
      >
        <Upload size={24} className="mx-auto text-gray-400 mb-2" />
        <p className="text-xs text-gray-500">Arraste um arquivo .docx ou clique para selecionar</p>
        <input type="file" accept=".docx" onChange={handleChange} disabled={disabled} className="hidden" id="template-upload" />
        <label htmlFor="template-upload" className="block mt-2 text-xs text-verde font-semibold cursor-pointer">Selecionar arquivo</label>
      </div>

      {file && (
        <div className="space-y-3">
          <p className="text-xs text-gray-500 truncate">{file.name} ({(file.size / 1024).toFixed(1)} KB)</p>
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Nome do Template</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition bg-white"
              placeholder="Ex: Contrato de Locação"
            />
          </div>
          <button type="submit" disabled={disabled || !name} className="w-full bg-verde text-white px-5 py-3 rounded-xl text-sm font-semibold hover:bg-verde-medio transition disabled:opacity-50">
            Enviar Template
          </button>
        </div>
      )}
    </form>
  )
}
