'use client'
import { useState } from 'react'
import { FileText, FileDown, Trash2 } from 'lucide-react'
import { TIPOS_DOCUMENTO, STATUS_DOCUMENTO, EVENTO_LABELS } from '@/lib/documentos/constants'
import type { DocumentoContrato, HistoricoDocumento } from '@/lib/documentos/types'
import { formatDate } from '@/lib/utils/formatters'

interface Props {
  documento: (DocumentoContrato & { historico?: HistoricoDocumento[]; template?: any | null }) | null
  loading: boolean
  onGerarDocx: () => Promise<void>
  onGerarPdf: () => Promise<void>
  onExcluir: () => Promise<void>
}

export default function DocumentoPanel({
  documento,
  loading,
  onGerarDocx,
  onGerarPdf,
  onExcluir,
}: Props) {
  const [visualizando, setVisualizando] = useState(false)
  const [arquivoPreview, setArquivoPreview] = useState<{ tipo: 'pdf' | 'docx'; url?: string; html?: string } | null>(null)
  const [carregandoVisualizacao, setCarregandoVisualizacao] = useState(false)

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400 min-h-[400px]">
        <span className="w-6 h-6 border-2 border-verde/30 border-t-verde rounded-full animate-spin" />
      </div>
    )
  }

  if (!documento) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400 min-h-[400px]">
        <p className="text-center">
          <FileText size={40} className="mx-auto mb-3 opacity-10" />
          Selecione um documento para visualizar os detalhes.
        </p>
      </div>
    )
  }

  const cfg = TIPOS_DOCUMENTO[documento.tipo_documento]
  const status = STATUS_DOCUMENTO[documento.status]
  const historico = documento.historico ?? []

  const podeExcluir = documento.status !== 'ASSINADO'

  const handleVisualizar = async () => {
    if (!documento) return
    setCarregandoVisualizacao(true)
    try {
      const tipo = documento.arquivo_pdf ? 'pdf' : 'docx'
      const res = await fetch(`/api/documentos/${documento.id}/preview-inline?tipo=${tipo}`)
      const json = await res.json()
      if (json.error) return alert(json.error)

      if (tipo === 'pdf') {
        setArquivoPreview({ tipo: 'pdf', url: json.url })
      } else {
        setArquivoPreview({ tipo: 'docx', html: json.html })
      }
      setVisualizando(true)
    } catch (e: any) {
      alert(e.message)
    } finally {
      setCarregandoVisualizacao(false)
    }
  }

  const fecharVisualizacao = () => {
    setVisualizando(false)
    setArquivoPreview(null)
  }

  return (
    <div className="flex-1 flex flex-col min-h-[400px] overflow-y-auto">
      {/* Header */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 mb-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <span className="text-3xl shrink-0">{cfg?.icone ?? '📄'}</span>
            <div className="min-w-0">
              <h1 className="font-serif text-2xl text-gray-900 break-words">{documento.titulo}</h1>
              <p className="text-sm text-gray-500 mt-0.5">{cfg?.label ?? documento.tipo_documento}</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2 shrink-0">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold ${status?.cls ?? 'bg-gray-100 text-gray-500'}`}>
              {status?.icone ?? '📄'} {status?.label ?? documento.status}
            </span>
            <span className="text-xs text-gray-400 font-mono">#{documento.numero ?? '—'} · v{documento.versao}</span>
          </div>
        </div>
      </div>

      {/* Visualização inline */}
      {visualizando && arquivoPreview && (
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden mb-5">
          <div className="flex items-center justify-between px-7 py-5 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <FileText size={18} className="text-verde-brilho"/>
              <h2 className="text-white font-semibold">Visualização do Documento</h2>
            </div>
            <button onClick={fecharVisualizacao} className="text-xs text-gray-400 hover:text-gray-600">Fechar</button>
          </div>
          <div className="p-2">
            {arquivoPreview.tipo === 'pdf' && arquivoPreview.url ? (
              <iframe src={arquivoPreview.url} className="w-full h-[800px] rounded-xl border border-gray-100" title="Visualização do Documento" />
            ) : arquivoPreview.html ? (
              <iframe srcDoc={arquivoPreview.html} className="w-full h-[800px] rounded-xl border border-gray-100" title="Visualização do Documento" />
            ) : null}
          </div>
        </div>
      )}

      {/* Informações Gerais */}
      <div className="grid grid-cols-3 gap-5 mb-5">
        <InfoCard titulo="Informações Gerais">
          <Row label="Tipo" value={cfg?.label ?? documento.tipo_documento} />
          <Row label="Número" value={documento.numero ?? '—'} mono />
          <Row label="Versão" value={`v${documento.versao}`} />
          <Row label="Data de Emissão" value={documento.data_emissao ? formatDate(documento.data_emissao) : '—'} />
          <Row label="Data de Assinatura" value={documento.data_assinatura ? formatDate(documento.data_assinatura) : '—'} />
          <Row label="Status" value={status?.label ?? documento.status} />
        </InfoCard>

        <InfoCard titulo="Arquivos Gerados">
          {documento.arquivo_docx ? (
            <Row label="DOCX" value="Disponível" />
          ) : (
            <Row label="DOCX" value="Não gerado" />
          )}
          {documento.arquivo_pdf ? (
            <Row label="PDF" value="Disponível" />
          ) : (
            <Row label="PDF" value="Não gerado" />
          )}
          <Row label="Hash (integridade)" value={documento.hash ? `${documento.hash.slice(0, 16)}…` : '—'} mono />
        </InfoCard>

        <InfoCard titulo="Observações">
          {documento.observacoes ? (
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{documento.observacoes}</p>
          ) : (
            <p className="text-[12px] text-gray-400">Sem observações.</p>
          )}
        </InfoCard>
      </div>

      {/* Histórico */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 mb-5">
        <h2 className="text-[12px] font-bold text-gray-400 uppercase tracking-wide mb-4 flex items-center gap-2">
          📜 Histórico de Atividades ({historico.length})
        </h2>
        {historico.length === 0 ? (
          <p className="text-[12px] text-gray-400">Nenhuma atividade registrada.</p>
        ) : (
          <div className="space-y-3">
            {historico.map((h) => (
              <div key={h.id} className="flex items-start gap-3">
                <span className="mt-0.5 text-sm">●</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                    {formatarDataEventos(h.created_at ?? '')} · {EVENTO_LABELS[h.evento as keyof typeof EVENTO_LABELS] ?? h.evento}
                  </p>
                  {h.descricao && <p className="text-sm text-gray-700 mt-0.5 break-words">{h.descricao}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Ações */}
      <div className="mt-auto pt-4 border-t border-gray-100">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          <ActionBtn icone={<FileText size={15} />} label="Visualizar" title="Visualizar" onClick={handleVisualizar} disabled={!documento.arquivo_docx && !documento.arquivo_pdf || carregandoVisualizacao} />
          <ActionBtn icone={<FileDown size={15} />} label="Gerar DOCX" title="Gerar DOCX" onClick={onGerarDocx} variant="green" />
          <ActionBtn icone={<FileDown size={15} />} label="Gerar PDF" title="Gerar PDF" onClick={onGerarPdf} variant="green" />
          <ActionBtn icone={<Trash2 size={15} />} label="Excluir" title="Excluir documento" onClick={onExcluir} variant="red" disabled={!podeExcluir} />
        </div>
      </div>
    </div>
  )
}

function InfoCard({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5">
      <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-wide mb-3">{titulo}</h3>
      <div className="space-y-2.5">{children}</div>
    </div>
  )
}

interface RowProps { label: string; value: string | null | undefined; mono?: boolean; bold?: boolean }
function Row({ label, value, mono, bold }: RowProps) {
  if (value === null || value === undefined || value === '') return null
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">{label}</span>
      <span className={`text-sm text-gray-800 ${bold ? 'font-semibold' : ''} ${mono ? 'font-mono' : ''}`}>{value}</span>
    </div>
  )
}

interface ActionBtnProps {
  icone: React.ReactNode
  label: string
  title: string
  onClick: () => void | Promise<void>
  disabled?: boolean
  variant?: 'green' | 'yellow' | 'red' | 'gray'
}
function ActionBtn({ icone, label, title, onClick, disabled, variant = 'green' }: ActionBtnProps) {
  const base = 'inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium transition disabled:opacity-40 disabled:cursor-not-allowed'
  const styles: Record<string, string> = {
    green: 'bg-verde text-white hover:bg-verde-medio',
    yellow: 'bg-ouro text-verde hover:brightness-95',
    red: 'bg-red-600 text-white hover:bg-red-700',
    gray: 'bg-gray-100 text-gray-700 hover:bg-gray-200',
  }
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${styles[variant ?? 'green']}`}
    >
      {icone} {label}
    </button>
  )
}

function formatarDataEventos(d: string): string {
  if (!d) return ''
  const iso = d.split('T')[0]
  const [y, m, day] = iso.split('-')
  return `${day}/${m}/${y}`
}

