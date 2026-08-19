import { NextRequest, NextResponse } from 'next/server'
import { documentoService } from '@/lib/documentos/DocumentoService'
import { requireCanSendDocuments } from '@/lib/permissions/check'

async function getUserId(): Promise<string | null> {
  const { createClient } = await import('@/lib/supabase/server')
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  return user?.id ?? null
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const usuarioId = await getUserId()
    if (!usuarioId) {
      return NextResponse.json({ error: 'Usuário autenticado necessário' }, { status: 401 })
    }

    await requireCanSendDocuments()

    const doc = await documentoService.buscarDocumento(id)

    const { createClient } = await import('@/lib/supabase/server')
    const sb = await createClient()
    const { data: contrato } = await sb
      .from('contratos')
      .select('criado_por')
      .eq('id', doc.contrato_id)
      .single()

    const docAtualizado = await documentoService.atualizarDocumento(
      id,
      {
        status: 'PENDENTE_ASSINATURA',
      },
      usuarioId
    )

    await documentoService.registrarHistorico(id, 'reenviado', 'Documento reenviado para assinatura', usuarioId)

    const criadoPor = (contrato as any)?.criado_por as string | undefined
    if (criadoPor && criadoPor !== usuarioId) {
      const { createNotificationServer } = await import('@/lib/notifications/server')
      await createNotificationServer({
        userId: criadoPor,
        tipo: 'novo_documento',
        mensagem: `Documento "${docAtualizado.titulo}" foi reenviado para assinatura no contrato ${docAtualizado.numero ?? ''}.`,
        link: `/contratos/${docAtualizado.contrato_id}/documentos`,
        prioridade: 'media',
        dados: { titulo: docAtualizado.titulo, contrato_numero: docAtualizado.numero ?? '', contrato_id: docAtualizado.contrato_id, documento_id: docAtualizado.id },
      })
    }

    return NextResponse.json({ documento: docAtualizado })
  } catch (error) {
    console.error('Error resending document:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 403 })
  }
}
