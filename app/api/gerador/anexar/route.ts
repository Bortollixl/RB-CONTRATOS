import { NextRequest, NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { documentoService } from '@/lib/documentos/DocumentoService'
import { uploadDocumentoFile } from '@/lib/documentos/documento-storage'

const DOCX_MIMETYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
const PDF_MIMETYPE = 'application/pdf'

const CATEGORIA_PARA_TIPO: Record<string, string> = {
  contrato: 'CONTRATO',
  termo: 'TERMO_RESPONSABILIDADE',
  encerramento: 'TERMO_ENCERRAMENTO',
  laudo: 'LAUDO_ENTRADA',
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const categoria = (formData.get('categoria') as string | null)?.trim() ?? ''
    const contratoId = (formData.get('contratoId') as string | null)?.trim() ?? ''
    const laudoId = (formData.get('laudoId') as string | null)?.trim() ?? ''
    const file = formData.get('file') as File | null

    if (!categoria) {
      return NextResponse.json({ error: 'Categoria é obrigatória' }, { status: 400 })
    }

    if (categoria === 'laudo' && !laudoId) {
      return NextResponse.json({ error: 'laudoId é obrigatório para categoria laudo' }, { status: 400 })
    }

    if (categoria !== 'laudo' && !contratoId) {
      return NextResponse.json({ error: 'contratoId é obrigatório para esta categoria' }, { status: 400 })
    }

    if (!file) {
      return NextResponse.json({ error: 'Arquivo não enviado' }, { status: 400 })
    }

    const tipoDocumento = CATEGORIA_PARA_TIPO[categoria]
    if (!tipoDocumento) {
      return NextResponse.json({ error: 'Categoria inválida' }, { status: 400 })
    }

    const sbUser = await createClient()
    const { data: { user } } = await sbUser.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const allowedIds = ['23fb713d-fc97-4f1f-bcf0-7994d0fd2e9f', '7f332bb6-c46a-4cd8-a315-bdcdd8b230f8']
    const allowedEmails = ['gabriel.silva@resinasbrasil.com.br', 'fernanda.costa@resinasbrasil.com.br', 'josinei.moraes@slb-resinagem.com.br']

    const profileMatch = allowedIds.includes(user.id) || allowedEmails.includes(user.email ?? '')
    if (!profileMatch) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const usuarioId = user.id
    const sb = await createAdminClient()

    let contratoIdFinal = contratoId

    if (categoria === 'laudo' && laudoId) {
      const { data: laudo } = await sb.from('laudos_vistoria').select('contrato_id').eq('id', laudoId).single()
      if (!laudo?.contrato_id) {
        return NextResponse.json({ error: 'Laudo não encontrado ou sem contrato vinculado' }, { status: 404 })
      }
      contratoIdFinal = laudo.contrato_id
    }

    let documento = formData.get('documentoId') as string | null
      ? await documentoService.buscarDocumento(formData.get('documentoId') as string)
      : null

    if (!documento) {
      const existentes = await documentoService.listarDocumentos(contratoIdFinal)
      documento = existentes.find((d) => d.tipo_documento === tipoDocumento && d.contrato_id === contratoIdFinal) ?? null
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const isPdf = file.type === PDF_MIMETYPE || file.name.toLowerCase().endsWith('.pdf')
    const mimeType = isPdf ? PDF_MIMETYPE : DOCX_MIMETYPE
    const versao = documento?.versao ?? 1
    const documentoIdFinal = documento?.id ?? `doc_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`

    const storagePath = documento
      ? `documentos/${contratoIdFinal}/${documentoIdFinal}/v${versao}/${isPdf ? 'pdf' : 'docx'}/${file.name.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9._-]/g, '_')}`
      : `documentos/${contratoIdFinal}/${documentoIdFinal}/v1/${isPdf ? 'pdf' : 'docx'}/${file.name.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9._-]/g, '_')}`

    await uploadDocumentoFile(buffer, storagePath, mimeType)

    if (!documento) {
      const titulos: Record<string, string> = {
        CONTRATO: 'Contrato Principal',
        TERMO_RESPONSABILIDADE: 'Termo de Responsabilidade',
        TERMO_ENCERRAMENTO: 'Termo de Encerramento e Quitação',
        LAUDO_ENTRADA: 'Laudo de Vistoria',
        ADITIVO_PRAZO: 'Aditivo de Prazo',
        ADITIVO_VALOR: 'Aditivo de Valor',
        ADITIVO_REAJUSTE: 'Aditivo de Reajuste',
        ADITIVO_ALTERACAO: 'Aditivo de Alteração Contratual',
        OUTROS: 'Outro Documento',
      }
      const { data: contrato } = await sb.from('contratos').select('numero').eq('id', contratoIdFinal).single()
      const numeroBase = String((contrato as any)?.numero ?? '')
      await documentoService.criarDocumento(contratoIdFinal, {
        tipo_documento: tipoDocumento as any,
        titulo: titulos[tipoDocumento] ?? 'Documento',
        numero: numeroBase || undefined,
        data_emissao: new Date().toISOString().split('T')[0],
        observacoes: `Documento importado do Gerador de Documentos (${categoria}).`,
      }, usuarioId)

      const atualizados = await documentoService.listarDocumentos(contratoIdFinal)
      const atualizado = atualizados.find((d) => d.tipo_documento === tipoDocumento && d.contrato_id === contratoIdFinal) ?? null
      if (!atualizado) {
        return NextResponse.json({ error: 'Não foi possível localizar o documento criado' }, { status: 500 })
      }
      documento = atualizado
    }

    const updatePayload: any = {
      [isPdf ? 'arquivo_pdf' : 'arquivo_docx']: storagePath,
      status: 'GERADO',
      atualizado_em: new Date().toISOString(),
    }

    if (isPdf && documento.arquivo_docx) {
      updatePayload.arquivo_pdf = storagePath
    } else if (!isPdf && documento.arquivo_pdf) {
      updatePayload.arquivo_docx = storagePath
    }

    await sb
      .from('documentos_contrato')
      .update(updatePayload)
      .eq('id', documento.id)

    await documentoService.registrarHistorico(
      documento.id,
      isPdf ? 'pdf_gerado' : 'docx_gerado',
      `Arquivo ${isPdf ? 'PDF' : 'DOCX'} importado do Gerador de Documentos`,
      usuarioId
    )

    return NextResponse.json({ documentoId: documento.id })
  } catch (error) {
    console.error('Error attaching generated document:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
