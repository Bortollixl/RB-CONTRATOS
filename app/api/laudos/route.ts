import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const contratoId = request.nextUrl.searchParams.get('contratoId')
    if (!contratoId) {
      return NextResponse.json({ error: 'contratoId é obrigatório' }, { status: 400 })
    }

    const sb = await createClient()

    const { data, error } = await sb
      .from('laudos_vistoria')
      .select('id, nome_documento, responsavel_vistoria, locador_presente, created_at, updated_at')
      .eq('contrato_id', contratoId)
      .order('created_at', { ascending: false })

    if (error) {
      throw error
    }

    return NextResponse.json({ laudos: data ?? [] })
  } catch (error) {
    console.error('Erro ao buscar laudos:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
