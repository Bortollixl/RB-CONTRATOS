'use client'
import { useContrato } from '@/hooks'
import { useParams } from 'next/navigation'
import { FilePen, CheckCircle, Printer, FileText, Loader2, XCircle } from 'lucide-react'
import { formatMoney, formatDate, formatDocumento } from '@/lib/utils/formatters'
import Link from 'next/link'
import { ContratoTabs } from '@/components/documentos/ContratoTabs'
import { useState, useEffect, useCallback } from 'react'
import type { DocumentoContrato } from '@/lib/documentos/types'
import { usePermissions } from '@/hooks/usePermissions'
import { notifyContractApproved, notifyContractRejected, notifyContractSentForReview } from '@/lib/notifications/trigger'

const SL: Record<string,string> = { ativo:'bg-green-100 text-green-700',encerrado:'bg-red-100 text-red-700',pendente_revisao:'bg-yellow-100 text-yellow-700',pendente_renovacao:'bg-blue-100 text-blue-700' }
const SN: Record<string,string> = { ativo:'Ativo',encerrado:'Encerrado',pendente_revisao:'Pendente',pendente_renovacao:'Renovação' }

function Card({ title, children }: any) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="bg-verde px-6 py-4"><h3 className="text-white text-[13px] font-semibold uppercase tracking-wide">{title}</h3></div>
      <div className="p-6 flex flex-col gap-3">{children}</div>
    </div>
  )
}
function Row({ label, value, mono, bold }: any) {
  if (!value) return null
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">{label}</span>
      <span className={`text-sm text-gray-800 ${bold?'font-semibold':''} ${mono?'font-mono':''}`}>{value}</span>
    </div>
  )
}

const CHECKS = [
  {k:'imovel_limpo',l:'Imóvel Limpo'},{k:'pintura_nova',l:'Pintura Nova'},
  {k:'fechaduras_funcionando',l:'Fechaduras OK'},{k:'chaves_nas_portas',l:'Chaves nas Portas'},
  {k:'vidros_perfeito_estado',l:'Vidros OK'},{k:'chuveiro_eletrico',l:'Chuveiro Elétrico'},
  {k:'lampadas_funcionando',l:'Lâmpadas OK'},{k:'descarga_funcionando',l:'Descarga OK'},
  {k:'torneiras_funcionando',l:'Torneiras OK'},{k:'loucas_sanitarias',l:'Louças OK'},
  {k:'piso_perfeito_estado',l:'Piso OK'},{k:'goteiras',l:'Goteiras'},
]

const TIPOS_DOCUMENTO: Record<string, { label: string; icone: string }> = {
  CONTRATO: { label: 'Contrato Principal', icone: '📄' },
  TERMO_RESPONSABILIDADE: { label: 'Termo de Responsabilidade', icone: '📃' },
  TERMO_ENCERRAMENTO: { label: 'Termo de Encerramento e Quitação', icone: '📝' },
  LAUDO_ENTRADA: { label: 'Laudo de Vistoria', icone: '🔍' },
  ADITIVO_PRAZO: { label: 'Aditivo de Prazo', icone: '✏️' },
  ADITIVO_VALOR: { label: 'Aditivo de Valor', icone: '💰' },
  ADITIVO_REAJUSTE: { label: 'Aditivo de Reajuste', icone: '📈' },
  ADITIVO_ALTERACAO: { label: 'Aditivo de Alteração Contratual', icone: '🔧' },
  RECIBO_QUITACAO: { label: 'Recibo de Quitação', icone: '✅' },
  ALTERACAO_CONTA: { label: 'Alteração de Conta', icone: '🏦' },
  ALTERACAO_ENDERECO: { label: 'Alteração de Endereço', icone: '📍' },
  ALTERACAO_CNPJ_INCORPORACAO: { label: 'Alteração de CNPJ / Incorporação', icone: '🏢' },
  OUTROS: { label: 'Outro Documento', icone: '📎' },
}

export default function ContratoDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { contrato: c, laudo, loading } = useContrato(id)
  const { canApproveContracts, isFernanda, isGabriel, profile } = usePermissions()
  const [documentos, setDocumentos] = useState<DocumentoContrato[]>([])
  const [loadingDocs, setLoadingDocs] = useState(true)
  const [criandoPadroes, setCriandoPadroes] = useState(false)
  const [aproving, setAproving] = useState(false)
  const [reproving, setReproving] = useState(false)
  const [motivo, setMotivo] = useState('')
  const [showMotivo, setShowMotivo] = useState(false)

  const fetchDocumentos = useCallback(async () => {
    setLoadingDocs(true)
    try {
      const res = await fetch(`/api/documentos?contratoId=${id}`)
      const json = await res.json()
      setDocumentos(json.documentos ?? [])
    } catch {
      setDocumentos([])
    } finally {
      setLoadingDocs(false)
    }
  }, [id])

  useEffect(() => {
    fetchDocumentos()
  }, [fetchDocumentos])

  const handleCriarPadroes = async () => {
    if (!confirm('Criar documentos padrão (Contrato, Termos e Laudos) para este contrato?')) return
    setCriandoPadroes(true)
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
    } finally {
      setCriandoPadroes(false)
    }
  }

  const handleImprimir = () => {
    window.print()
  }

  const handleAprovar = async () => {
    if (!c || !id) return
    setAproving(true)
    try {
      const sb = await (await import('@/lib/supabase/client')).createClient()
      const { error } = await (sb.from('contratos') as any).update({ status: 'ativo' }).eq('id', id)
      if (error) throw error

      const { data: { user } } = await sb.auth.getUser()
      if (user) {
        await notifyContractApproved(c.criado_por || '', c.numero, id, user.email || 'Fernanda')
      }

      alert('Contrato aprovado com sucesso!')
      window.location.reload()
    } catch (error) {
      console.error(error)
      alert('Erro ao aprovar contrato.')
    } finally {
      setAproving(false)
    }
  }

  const handleReprovar = async () => {
    if (!c || !id || !motivo.trim()) {
      alert('Informe o motivo da reprovação.')
      return
    }
    setReproving(true)
    try {
      const sb = await (await import('@/lib/supabase/client')).createClient()
      const { error } = await (sb.from('contratos') as any).update({ status: 'encerrado', data_encerramento: new Date().toISOString().split('T')[0] }).eq('id', id)
      if (error) throw error

      const { data: { user } } = await sb.auth.getUser()
      if (user) {
        await notifyContractRejected(c.criado_por || '', c.numero, id, motivo)
      }

      alert('Contrato reprovado.')
      window.location.reload()
    } catch (error) {
      console.error(error)
      alert('Erro ao reprovar contrato.')
    } finally {
      setReproving(false)
      setShowMotivo(false)
      setMotivo('')
    }
  }

  const handleDownloadDoc = async (doc: DocumentoContrato, tipo: 'docx' | 'pdf') => {
    const res = await fetch(`/api/documentos/${doc.id}/arquivo?tipo=${tipo}`)
    const json = await res.json()
    if (json.error) return alert(json.error)
    const a = document.createElement('a')
    a.href = json.url
    a.download = json.fileName ?? `documento.${tipo}`
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    a.style.display = 'none'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  const handleVisualizarDoc = async (doc: DocumentoContrato) => {
    const tipo = doc.arquivo_pdf ? 'pdf' : 'docx'
    const res = await fetch(`/api/documentos/${doc.id}/arquivo?tipo=${tipo}`)
    const json = await res.json()
    if (json.error) return alert(json.error)
    window.open(json.url, '_blank')
  }

  if (loading) return <div className="p-10 flex items-center justify-center h-64"><span className="w-8 h-8 border-2 border-verde/30 border-t-verde rounded-full animate-spin"/></div>
  if (!c) return <div className="p-10 text-gray-400">Contrato não encontrado.</div>

  return (
    <div className="p-10 print:p-0 print:m-0">
      <div className="no-print flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-400 mb-3">
            <Link href="/contratos" className="hover:text-verde">Contratos</Link><span>/</span>
            <span className="text-gray-700 font-medium">{c.numero}</span>
          </div>
          <h1 className="font-serif text-4xl text-gray-900">{c.numero}</h1>
          <div className="flex items-center gap-3 mt-2">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${SL[c.status]||'bg-gray-100 text-gray-500'}`}>
              <span className="w-1.5 h-1.5 rounded-full bg-current"/>{SN[c.status]||c.status}
            </span>
            <span className="text-sm text-gray-400">{c.numero_contrato}</span>
            <span className="text-sm font-semibold text-verde">{c.empresa_curto}</span>
            {c.status === 'pendente_revisao' && (isFernanda || isGabriel) && canApproveContracts && (
              <div className="flex items-center gap-2 ml-2">
                <button
                  onClick={handleAprovar}
                  disabled={aproving}
                  className="inline-flex items-center gap-1.5 bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-green-700 transition disabled:opacity-50"
                >
                  {aproving ? <Loader2 size={13} className="animate-spin"/> : <CheckCircle size={13}/>}
                  {aproving ? 'Aprovando...' : 'Aprovar'}
                </button>
                <button
                  onClick={() => setShowMotivo(true)}
                  disabled={reproving}
                  className="inline-flex items-center gap-1.5 bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-red-700 transition disabled:opacity-50"
                >
                  <XCircle size={13}/> Reprovar
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <img src="/images/logogrupo.png" alt="Grupo RB" className="h-[35px] w-auto object-contain" />
          <div className="flex gap-3">
            <Link href={`/contratos/${id}/editar`} className="inline-flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-200 transition">
              <FilePen size={15}/> Editar
            </Link>
           <button onClick={handleImprimir} className="inline-flex items-center gap-2 bg-ouro text-verde px-4 py-2 rounded-xl text-sm font-bold hover:brightness-95 transition">
              <Printer size={15}/> Imprimir
            </button>
            <Link href={`/gerador?contratoId=${id}`} className="inline-flex items-center gap-2 bg-verde text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-verde-medio transition">
              <FileText size={15}/> Gerar Documento
            </Link>
          </div>
        </div>
       </div>

      <ContratoTabs contratoId={id as string} />

       <div className="grid grid-cols-3 gap-6 mb-6 print:gap-4">
        <Card title="Locador">
          <Row label="Nome" value={c.locador_nome} bold/>
          <Row label="CPF/CNPJ" value={c.locador_cpf_cnpj} mono/>
          <Row label="E-mail" value={c.locador_email}/>
          <Row label="Telefone" value={c.locador_telefone}/>
        </Card>
        <Card title="Imóvel Locado">
          <Row label="Endereço" value={`${c.imovel_endereco}${c.imovel_numero?', '+c.imovel_numero:''}`} bold/>
          <Row label="Município" value={c.imovel_municipio}/>
          <Row label="Estado" value={c.imovel_estado}/>
          <Row label="CEP" value={c.imovel_cep} mono/>
        </Card>
        <Card title="Empresa Locatária">
          <Row label="Empresa" value={c.empresa_nome} bold/>
          <Row label="CNPJ" value={c.empresa_cnpj} mono/>
          <Row label="Fazenda" value={c.fazenda_nome}/>
          <Row label="C.C." value={c.centro_custo} mono/>
        </Card>
        <Card title="Período e Valores">
          <Row label="Início" value={formatDate(c.data_inicio)}/>
          <Row label="Término" value={formatDate(c.data_termino)}/>
          <Row label="Duração" value={`${c.periodo_meses} meses`}/>
          <div className="mt-2 pt-2 border-t border-gray-100">
            <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wide mb-1">Aluguel Mensal</p>
            <p className="font-serif text-3xl text-verde">{formatMoney(Number(c.valor_aluguel))}</p>
          </div>
        </Card>
        <Card title="Dados Bancários">
          <Row label="Banco" value={c.banco} bold/>
          <Row label="Agência" value={c.agencia} mono/>
          <Row label="Conta" value={c.numero_conta} mono/>
          <Row label="Tipo" value={c.tipo_conta==='CORRENTE'?'Conta Corrente':'Conta Poupança'}/>
          <Row label="Vencimento" value={`Todo dia ${c.dia_vencimento}`}/>
        </Card>
        <Card title="Testemunhas">
          <Row label="Testemunha 1" value={c.testemunha1_nome} bold/>
          <Row label="CPF 1" value={c.testemunha1_cpf} mono/>
          {c.testemunha2_nome&&<><Row label="Testemunha 2" value={c.testemunha2_nome} bold/><Row label="CPF 2" value={c.testemunha2_cpf} mono/></>}
        </Card>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-6">
        <div className="no-print bg-verde px-7 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText size={18} className="text-verde-brilho"/>
            <h2 className="text-white font-semibold">Documentos Vinculados</h2>
          </div>
          <button
            onClick={handleCriarPadroes}
            disabled={criandoPadroes}
            className="inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-xl text-sm font-semibold transition disabled:opacity-50"
          >
            {criandoPadroes ? <Loader2 size={15} className="animate-spin"/> : <FileText size={15}/>}
            {criandoPadroes ? 'Criando...' : 'Criar Documentos Padrão'}
          </button>
        </div>
        <div className="p-7">
          {loadingDocs ? (
            <div className="flex items-center justify-center h-24 text-gray-400">
              <span className="w-5 h-5 border-2 border-verde/30 border-t-verde rounded-full animate-spin mr-2"/>
              Carregando documentos...
            </div>
          ) : documentos.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <FileText size={36} className="mx-auto mb-3 opacity-20" />
              <p className="text-sm">Nenhum documento vinculado.</p>
              <p className="text-xs mt-1">Clique em "Criar Documentos Padrão" para gerar os documentos do contrato.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {documentos.map((doc) => {
                const cfg = TIPOS_DOCUMENTO[doc.tipo_documento]
                return (
                  <div key={doc.id} className="border border-gray-100 rounded-xl p-4 hover:border-verde/30 transition bg-gray-50/50">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-2xl">{cfg?.icone ?? '📄'}</span>
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-gray-900 truncate">{doc.titulo}</p>
                        <p className="text-xs text-gray-500">{cfg?.label ?? doc.tipo_documento}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {(doc.arquivo_docx || doc.arquivo_pdf) && (
                        <button
                          onClick={() => handleVisualizarDoc(doc)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 transition"
                        >
                          <FileText size={13}/> Visualizar
                        </button>
                      )}
                      {!doc.arquivo_docx && !doc.arquivo_pdf && (
                        <span className="text-xs text-gray-400">Sem arquivo gerado</span>
                      )}
                      <Link
                        href={`/contratos/${id}/documentos`}
                        className="ml-auto text-xs text-verde font-semibold hover:underline"
                      >
                        Gerenciar
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <div className="no-print">
        <Link href={`/contratos/${id}/documentos`} className="inline-flex items-center gap-2 bg-verde text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-verde-medio transition shadow-sm mb-6">
          <FileText size={15}/> Abrir Gerenciador de Documentos
        </Link>
      </div>

      {showMotivo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <h3 className="text-base font-bold text-gray-900 mb-4">Motivo da Reprovação</h3>
            <textarea
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Descreva o motivo da reprovação..."
              rows={4}
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-verde-claro focus:ring-2 focus:ring-verde/10 transition"
            />
            <div className="flex items-center justify-end gap-3 mt-4">
              <button
                onClick={() => { setShowMotivo(false); setMotivo('') }}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-200 transition"
              >
                Cancelar
              </button>
              <button
                onClick={handleReprovar}
                disabled={reproving || !motivo.trim()}
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition disabled:opacity-50 flex items-center gap-2"
              >
                {reproving && <Loader2 size={14} className="animate-spin"/>}
                Reprovar Contrato
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
