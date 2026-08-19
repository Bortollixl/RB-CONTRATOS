import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { documentoService } from '@/lib/documentos/DocumentoService'
import { requireCanGenerateDocuments } from '@/lib/permissions/check'

async function getUserId(): Promise<string | null> {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  return user?.id ?? null
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { contratoId }: { contratoId?: string } = body ?? {}
    const usuarioId = await getUserId()

    if (!usuarioId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    if (!contratoId) {
      return NextResponse.json({ error: 'contratoId é obrigatório' }, { status: 400 })
    }

    await requireCanGenerateDocuments()

    const sb = await createClient()
    const { data: existing } = await sb
      .from('documentos_contrato')
      .select('id')
      .eq('contrato_id', contratoId)
      .eq('tipo_documento', 'TERMO_RESPONSABILIDADE')
      .order('versao', { ascending: false })
      .limit(1)
      .maybeSingle()

    let documentoId = (existing as any)?.id as string | undefined
    let doc

    if (!documentoId) {
      doc = await documentoService.criarDocumento(contratoId, {
        tipo_documento: 'TERMO_RESPONSABILIDADE',
        titulo: 'Termo de Responsabilidade',
        numero: null,
        metadata: {},
      }, usuarioId)
      documentoId = doc.id
    } else {
      doc = await documentoService.buscarDocumento(documentoId)
    }

    const result = await documentoService.gerarDocx(documentoId, usuarioId)

    return new NextResponse(result.buffer as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': result.mimeType,
        'Content-Disposition': `attachment; filename="${result.fileName}"`,
      },
    })
  } catch (error) {
    console.error('Error generating termo responsabilidade:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 403 })
  }
}
