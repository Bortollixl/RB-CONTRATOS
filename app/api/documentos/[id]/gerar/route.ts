import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { documentoService } from '@/lib/documentos/DocumentoService'
import { requireCanGenerateDocuments } from '@/lib/permissions/check'

async function getUserId(): Promise<string | null> {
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
    const body = await request.json()
    const { formato }: { formato?: 'docx' | 'pdf' } = body ?? {}
    const usuarioId = await getUserId()

    if (!usuarioId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    await requireCanGenerateDocuments()

    if (formato === 'pdf') {
      const result = await documentoService.gerarPdf(id, usuarioId)
      return new NextResponse(result.buffer as unknown as BodyInit, {
        status: 200,
        headers: {
          'Content-Type': result.mimeType,
          'Content-Disposition': `attachment; filename="${result.fileName}"`,
        },
      })
    }

    const result = await documentoService.gerarDocx(id, usuarioId)
    return new NextResponse(result.buffer as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': result.mimeType,
        'Content-Disposition': `attachment; filename="${result.fileName}"`,
      },
    })
  } catch (error) {
    console.error('Error generating document:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 403 })
  }
}
