'use client'

import { useState } from 'react'
import { Upload, CheckCircle2 } from 'lucide-react'

export default function UploadLogoPage() {
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) return

    setUploading(true)
    setMessage(null)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao fazer upload')
      }

      setMessage(`Logo enviada com sucesso! Arquivo: ${data.fileName}`)
      setFile(null)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao fazer upload')
      setMessage(null)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 max-w-md w-full">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-verde rounded-xl flex items-center justify-center">
            <Upload size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Upload da Logo</h1>
            <p className="text-sm text-gray-500">Envie a logo do Grupo RB</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Selecione a imagem da logo
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-verde-claro transition bg-white"
              required
            />
            {file && (
              <p className="text-xs text-gray-500 mt-2">
                Arquivo: {file.name}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={!file || uploading}
            className="w-full flex items-center justify-center gap-2 bg-verde text-white px-5 py-3 rounded-xl font-bold text-[15px] hover:brightness-95 transition disabled:opacity-40"
          >
            {uploading ? 'Enviando...' : 'Enviar Logo'}
          </button>
        </form>

        {message && (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl flex items-start gap-3">
            <CheckCircle2 size={20} className="text-green-600 mt-0.5" />
            <p className="text-sm text-green-800">{message}</p>
          </div>
        )}

        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}
      </div>
    </div>
  )
}
