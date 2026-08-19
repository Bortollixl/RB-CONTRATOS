import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { documentoService } from '@/lib/documentos/DocumentoService'
import { createNotificationServer } from '@/lib/notifications/server'
import { requireCanSignDocuments, requireCanGenerateDocuments } from '@/lib/permissions/check'
import type { DocumentoPayload, StatusDocumento } from '@/lib/documentos/types'

async function getUserId(): Promise<string | null> {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  return user?.id ?? null
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const result = await documentoService.buscarDocumentoCompleto(id)
    return NextResponse.json(result)
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 404 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const usuarioId = await getUserId()

    const payload: Partial<DocumentoPayload & { status?: StatusDocumento; versao?: number; hash?: string | null; arquivo_docx?: string | null; arquivo_pdf?: string | null }> = { ...body }
    const incrementarVersao = body.incrementarVersao === true

    if (payload.status === 'ASSINADO') {
      await requireCanSignDocuments()
    }

    if (payload.arquivo_docx || payload.arquivo_pdf || payload.status === 'GERADO' || payload.status === 'CONVERTIDO') {
      await requireCanGenerateDocuments()
    }

    const doc = await documentoService.atualizarDocumento(id, payload, usuarioId, incrementarVersao)

    if (payload.status === 'ASSINADO') {
      const sb = await createClient()
      const { data: contrato } = await sb.from('contratos').select('criado_por').eq('id', doc.contrato_id).single()
      const criadoPor = (contrato as any)?.criado_por as string | undefined
      if (criadoPor && criadoPor !== usuarioId) {
        await createNotificationServer({
          userId: criadoPor,
          tipo: 'documento_aprovado',
          mensagem: `Documento "${doc.titulo}" foi assinado.`,
          link: `/contratos/${doc.contrato_id}/documentos`,
          prioridade: 'media',
          dados: { titulo: doc.titulo, contrato_numero: doc.numero ?? '', contrato_id: doc.contrato_id },
        })
      }
    }

    return NextResponse.json({ documento: doc })
  } catch (error) {
    console.error('Error updating document:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 403 })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const usuarioId = await getUserId()
    await requireCanGenerateDocuments()
    await documentoService.excluirDocumento(id, usuarioId)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting document:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 403 })
  }
}
