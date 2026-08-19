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
    const contratoId = body?.contratoId ?? body?.contrato_id
    if (!contratoId) {
      return NextResponse.json({ error: 'contratoId é obrigatório' }, { status: 400 })
    }
    const usuarioId = await getUserId()
    if (!usuarioId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    await requireCanGenerateDocuments()

    const result = await documentoService.criarDocumentosPadrao(contratoId, usuarioId)
    return NextResponse.json({ criados: result.criados, existentes: result.existentes })
  } catch (error) {
    console.error('Error provisioning default documents:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 403 })
  }
}
