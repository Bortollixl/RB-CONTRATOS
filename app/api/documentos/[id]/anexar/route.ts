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

    const formData = await request.formData()
    const file = formData.get('file') as File | null
    if (!file) {
      return NextResponse.json({ error: 'Arquivo não enviado' }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const doc = await documentoService.anexarDocumento(id, buffer, file.name, file.type, usuarioId)

    const { createClient } = await import('@/lib/supabase/server')
    const sb = await createClient()
    const { data: contrato } = await sb.from('contratos').select('criado_por').eq('id', doc.contrato_id).single()
    const criadoPor = (contrato as any)?.criado_por as string | undefined
    if (criadoPor && criadoPor !== usuarioId) {
      const { createNotificationServer } = await import('@/lib/notifications/server')
      await createNotificationServer({
        userId: criadoPor,
        tipo: 'novo_documento',
        mensagem: `Documento "${doc.titulo}" foi anexado ao contrato ${doc.numero ?? ''}.`,
        link: `/contratos/${doc.contrato_id}/documentos`,
        prioridade: 'media',
        dados: { titulo: doc.titulo, contrato_numero: doc.numero ?? '', contrato_id: doc.contrato_id, documento_id: doc.id },
      })
    }

    return NextResponse.json({ documento: doc })
  } catch (error) {
    console.error('Error attaching file:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 403 })
  }
}
