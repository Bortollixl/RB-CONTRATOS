'use client'
import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { FileText, Eye, History, Printer } from 'lucide-react'

const CATEGORIAS = [
  { value: 'contrato', label: 'Contrato' },
  { value: 'termo', label: 'Termo de Responsabilidade' },
  { value: 'encerramento', label: 'Termo de Encerramento e Quitação' },
  { value: 'laudo', label: 'Laudo de Vistoria' },
]

export default function GeradorPage() {
  const searchParams = useSearchParams()
  const [contratos, setContratos] = useState<any[]>([])
  const [categoria, setCategoria] = useState<string>('')
  const [selectedContrato, setSelectedContrato] = useState<string>('')
  const [selectedLaudo, setSelectedLaudo] = useState<string>('')
  const [laudoId, setLaudoId] = useState<string>('')
  const [laudos, setLaudos] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [previewHtml, setPreviewHtml] = useState<string>('')
  const [showPreview, setShowPreview] = useState(false)
  const [lastGenerated, setLastGenerated] = useState<{ blob: Blob; fileName: string; formato: 'pdf' | 'docx' } | null>(null)
  const [anexando, setAnexando] = useState(false)
  const [laudoHistory, setLaudoHistory] = useState<any[]>([])
  const [loadingHistory, setLoadingHistory] = useState(false)

  useEffect(() => {
    carregarContratos()
  }, [])

  useEffect(() => {
    const contratoId = searchParams.get('contratoId')
    const cat = searchParams.get('categoria')
    const laudo = searchParams.get('laudoId')
    if (contratoId) setSelectedContrato(contratoId)
    if (cat) setCategoria(cat)
    if (laudo) setLaudoId(laudo)
  }, [searchParams])

  useEffect(() => {
    if (categoria === 'laudo') {
      if (selectedContrato) {
        carregarLaudos()
      } else {
        setLaudos([])
        setLaudoHistory([])
      }
    } else {
      setLaudos([])
      setLaudoHistory([])
    }
  }, [categoria, selectedContrato])

  useEffect(() => {
    if (categoria === 'laudo' && laudoId && selectedContrato) {
      if (!laudos.some((l: any) => l.id === laudoId)) {
        carregarLaudos()
      }
      setSelectedLaudo(laudoId)
    }
  }, [categoria, laudoId, selectedContrato, laudos])

  const carregarContratos = async () => {
    try {
      const res = await fetch('/api/gerador/contratos')
      const text = await res.text()
      let json: any = {}
      try {
        json = JSON.parse(text)
      } catch {
        console.error('Resposta inesperada de /api/gerador/contratos:', text)
        json = { contratos: [] }
      }
      setContratos(json.contratos ?? [])
    } catch (e) {
      console.error('Erro ao carregar contratos:', e)
      setContratos([])
    }
  }

  const carregarLaudos = async () => {
    if (!selectedContrato) return
    setLoadingHistory(true)
    try {
      const url = new URL('/api/laudos', window.location.origin)
      url.searchParams.set('contratoId', selectedContrato)
      const res = await fetch(url.toString())
      const text = await res.text()
      let json: any = {}
      try {
        json = JSON.parse(text)
      } catch {
        console.error('Resposta inesperada de /api/laudos:', text)
        json = { laudos: [] }
      }
      const list = json.laudos ?? []
      setLaudos(list)
      setLaudoHistory(list)
    } catch (e) {
      console.error('Erro ao carregar laudos:', e)
      setLaudos([])
      setLaudoHistory([])
    } finally {
      setLoadingHistory(false)
    }
  }

  const handleImprimir = async () => {
    if (!categoria) return alert('Selecione uma categoria.')
    if (categoria === 'laudo') {
      if (!selectedLaudo) return alert('Selecione um laudo.')
    } else {
      if (!selectedContrato) return alert('Selecione um contrato base.')
    }

    setLoading(true)
    try {
      let previewHtml = ''
      if (categoria === 'laudo') {
        const res = await fetch('/api/laudos/imprimir', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ laudoId: selectedLaudo }),
        })
        const json = await res.json()
        if (!res.ok) throw new Error(json.error || 'Erro ao gerar preview para impressão')
        previewHtml = json.html || '<html><body>Nenhum conteúdo disponível para impressão.</body></html>'
      } else {
        const body: any = { categoria, contratoId: selectedContrato }
        const res = await fetch('/api/gerador/preview', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
        const json = await res.json()
        if (!res.ok) throw new Error(json.error || 'Erro ao gerar preview para impressão')
        previewHtml = json.html || '<html><body>Nenhum conteúdo disponível para impressão.</body></html>'
      }

      const win = window.open('', '_blank', 'width=1200,height=800')
      if (!win) {
        alert('Popup bloqueado. Permita popups para imprimir.')
        return
      }
      win.document.write(previewHtml)
      win.document.close()
      setTimeout(() => { win.print() }, 300)
    } catch (e: any) {
      alert(e.message)
    } finally {
      setLoading(false)
    }
  }

  const handleGerarDocumento = async () => {
    if (!categoria) return alert('Selecione uma categoria.')
    if (categoria === 'laudo') {
      if (!selectedLaudo) return alert('Selecione um laudo.')
    } else {
      if (!selectedContrato) return alert('Selecione um contrato base.')
    }

    setLoading(true)
    try {
      if (categoria === 'laudo') {
        const body: any = { categoria }
        body.laudoId = selectedLaudo

        const res = await fetch('/api/gerador/pdf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })

        if (!res.ok) {
          const error = await res.json()
          throw new Error(error.error || 'Erro ao gerar PDF')
        }

        const blob = await res.blob()
        const fileName = `LAUDO-${selectedLaudo}.pdf`
        setLastGenerated({ blob, fileName, formato: 'pdf' })

        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = fileName
        a.click()
        URL.revokeObjectURL(url)
      } else {
        const body: any = { categoria, contratoId: selectedContrato }
        const res = await fetch('/api/gerador/docx', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })

        if (!res.ok) {
          const error = await res.json()
          throw new Error(error.error || 'Erro ao gerar DOCX')
        }

        const blob = await res.blob()
        const fileName = `${categoria}-${selectedContrato}.docx`
        setLastGenerated({ blob, fileName, formato: 'docx' })

        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = fileName
        a.click()
        URL.revokeObjectURL(url)
      }
    } catch (error) {
      console.error('Erro ao gerar documento:', error)
      alert('Erro ao gerar documento.')
    } finally {
      setLoading(false)
    }
  }

  const handleAnexar = async () => {
    if (!lastGenerated || !categoria) return

    setAnexando(true)
    try {
      const formData = new FormData()
      formData.append('categoria', categoria)
      formData.append('file', lastGenerated.blob, lastGenerated.fileName)
      if (categoria === 'laudo') {
        formData.append('laudoId', selectedLaudo)
      } else {
        formData.append('contratoId', selectedContrato)
      }

      const res = await fetch('/api/gerador/anexar', {
        method: 'POST',
        body: formData,
        credentials: 'same-origin',
      })

      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Erro ao anexar documento.')

      alert('Documento anexado ao contrato com sucesso!')
    } catch (e: any) {
      alert(e.message)
    } finally {
      setAnexando(false)
    }
  }

  const handlePreview = async () => {
    if (!categoria) return
    if (categoria === 'laudo' && !selectedLaudo) return
    if (categoria !== 'laudo' && !selectedContrato) return

    setLoading(true)
    try {
      const body: any = { categoria }
      if (categoria === 'laudo') {
        body.laudoId = selectedLaudo
      } else {
        body.contratoId = selectedContrato
      }

      const res = await fetch('/api/gerador/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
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

  return (
    <div className="p-10">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="font-serif text-4xl text-gray-900">Gerador de Documentos</h1>
          <p className="text-sm text-gray-400 mt-1">Selecione uma categoria e um contrato base. Os dados serão completados automaticamente.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="font-semibold text-sm text-gray-700 mb-4">Categoria</h2>
            <select
              value={categoria}
              onChange={(e) => {
                setCategoria(e.target.value)
                setSelectedLaudo('')
              }}
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition bg-white"
            >
              <option value="">Selecione uma categoria…</option>
              {CATEGORIAS.map(cat => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
          </div>

          {categoria === 'laudo' ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="font-semibold text-sm text-gray-700 mb-4">Laudo Base</h2>
               <select
                 value={selectedLaudo}
                 onChange={(e) => {
                   setSelectedLaudo(e.target.value)
                   setLaudoId(e.target.value)
                 }}
                 className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition bg-white"
               >
                <option value="">Selecione um laudo…</option>
                {laudos.map((l: any) => (
                  <option key={l.id} value={l.id}>{l.nome_documento || 'Laudo'} — {new Date(l.created_at).toLocaleDateString('pt-BR')}</option>
                ))}
              </select>
              <p className="text-xs text-gray-400 mt-2">
                Selecione um laudo já salvo para gerar o PDF/impressão.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="font-semibold text-sm text-gray-700 mb-4">Contrato Base</h2>
              <select
                value={selectedContrato}
                onChange={(e) => setSelectedContrato(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition bg-white"
              >
                <option value="">Selecione um contrato…</option>
                {contratos.map(c => (
                  <option key={c.id} value={c.id}>{c.numero} — {c.locador_nome}</option>
                ))}
              </select>
              <p className="text-xs text-gray-400 mt-2">
                Ao selecionar, o modelo será preenchido automaticamente com os dados do contrato, locador, locatário e imóvel.
              </p>
            </div>
          )}

          {categoria === 'laudo' && selectedContrato && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center gap-2 mb-4">
                <History size={18} className="text-verde" />
                <h2 className="font-semibold text-sm text-gray-700">Histórico de Laudos</h2>
              </div>
              {loadingHistory ? (
                <p className="text-sm text-gray-400">Carregando histórico...</p>
              ) : laudoHistory.length === 0 ? (
                <p className="text-sm text-gray-400">Nenhum laudo gerado para este contrato.</p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-auto">
                  {laudoHistory.map((laudo: any) => (
                    <div key={laudo.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:border-verde/30 hover:bg-verde-suave/10 transition">
                      <div>
                        <p className="text-sm font-bold text-gray-800">{laudo.nome_documento || 'Laudo sem nome'}</p>
                        <p className="text-xs text-gray-400">
                          {laudo.responsavel_vistoria ? `Responsável: ${laudo.responsavel_vistoria}` : 'Responsável não informado'}
                        </p>
                        <p className="text-xs text-gray-400">
                          {new Date(laudo.created_at).toLocaleDateString('pt-BR')} {new Date(laudo.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <span className="text-xs text-verde font-bold bg-verde-suave/50 px-2 py-0.5 rounded-full">
                        #{String(laudoHistory.indexOf(laudo) + 1).padStart(2, '0')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="font-semibold text-sm text-gray-700 mb-4">Ações</h2>
            <div className="flex flex-col gap-3">
              {categoria === 'laudo' ? (
                <>
                  <button onClick={handleGerarDocumento} disabled={loading || !categoria || !selectedLaudo} className="w-full inline-flex items-center justify-center gap-2 bg-verde text-white px-5 py-3 rounded-xl text-sm font-semibold hover:bg-verde-medio transition disabled:opacity-50">
                    <FileText size={18} /> Gerar PDF
                  </button>
                  <button onClick={handleImprimir} disabled={loading || !categoria || !selectedLaudo} className="w-full inline-flex items-center justify-center gap-2 bg-white border border-gray-200 text-gray-700 px-5 py-3 rounded-xl text-sm font-semibold hover:bg-gray-50 transition disabled:opacity-50">
                    <Printer size={18} /> Imprimir
                  </button>
                </>
              ) : (
                <>
                  <button onClick={handleGerarDocumento} disabled={loading || !categoria || !selectedContrato} className="w-full inline-flex items-center justify-center gap-2 bg-verde text-white px-5 py-3 rounded-xl text-sm font-semibold hover:bg-verde-medio transition disabled:opacity-50">
                    <FileText size={18} /> Gerar DOCX
                  </button>
                  <button onClick={handlePreview} disabled={loading || !categoria || !selectedContrato} className="w-full inline-flex items-center justify-center gap-2 bg-white border border-gray-200 text-gray-700 px-5 py-3 rounded-xl text-sm font-semibold hover:bg-gray-50 transition disabled:opacity-50">
                    <Eye size={18} /> Visualizar
                  </button>
                </>
              )}
              <button onClick={handleAnexar} disabled={anexando || !lastGenerated || !categoria || (categoria === 'laudo' ? !selectedLaudo : !selectedContrato)} className="w-full inline-flex items-center justify-center gap-2 bg-white border border-gray-200 text-gray-700 px-5 py-3 rounded-xl text-sm font-semibold hover:bg-gray-50 transition disabled:opacity-50">
                <FileText size={18} /> {anexando ? 'Anexando...' : 'Anexar ao Contrato'}
              </button>
            </div>
          </div>

          {showPreview && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-sm text-gray-700">Preview do Documento</h2>
                <button onClick={() => setShowPreview(false)} className="text-xs text-gray-400 hover:text-gray-600">Fechar</button>
              </div>
              <iframe srcDoc={previewHtml} className="w-full h-[600px] border border-gray-200 rounded-xl" title="Preview" />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
