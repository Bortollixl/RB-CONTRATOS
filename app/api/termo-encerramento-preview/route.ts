import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { documentoService } from '@/lib/documentos/DocumentoService'
import { requireCanGenerateDocuments } from '@/lib/permissions/check'
import { gerarHtmlTermoEncerramento } from '@/lib/documentos/termo-encerramento-html'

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
    const { data: contrato } = await sb
      .from('v_contratos_completo')
      .select('*')
      .eq('id', contratoId)
      .single()

    if (!contrato) {
      return NextResponse.json({ error: 'Contrato não encontrado' }, { status: 404 })
    }

    const html = gerarHtmlTermoEncerramento(contrato as any)

    return NextResponse.json({ html }, { status: 200 })
  } catch (error) {
    console.error('Error generating termo encerramento preview:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 403 })
  }
}
