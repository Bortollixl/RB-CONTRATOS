import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { documentoService } from '@/lib/documentos/DocumentoService'
import { requireCanGenerateDocuments } from '@/lib/permissions/check'

async function getUserId(): Promise<string | null> {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  return user?.id ?? null
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const contratoId = searchParams.get('contratoId')

    if (!contratoId) {
      return NextResponse.json({ error: 'contratoId é obrigatório' }, { status: 400 })
    }

    const usuarioId = await getUserId()
    if (!usuarioId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    await requireCanGenerateDocuments()

    const termos = await documentoService.listarDocumentos(contratoId)
    const termosFiltrados = termos.filter(
      (d) => d.tipo_documento === 'TERMO_RESPONSABILIDADE' || d.tipo_documento === 'TERMO_ENCERRAMENTO'
    )

    return NextResponse.json({ termos: termosFiltrados })
  } catch (error) {
    console.error('Error listing termos:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
