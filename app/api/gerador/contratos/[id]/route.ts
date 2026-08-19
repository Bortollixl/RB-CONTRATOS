import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const sb = createAdminClient()

    const { data: contrato } = await sb
      .from('v_contratos_completo')
      .select('*')
      .eq('id', id)
      .single()

    if (!contrato) {
      return NextResponse.json({ error: 'Contrato não encontrado' }, { status: 404 })
    }

    const { data: locador } = await sb
      .from('locadores')
      .select('*')
      .eq('id', contrato.locador_id)
      .single()

    const { data: imovel } = await sb
      .from('imoveis')
      .select('*')
      .eq('id', contrato.imovel_id)
      .single()

    const { data: empresa } = await sb
      .from('empresas')
      .select('*')
      .eq('id', contrato.empresa_id)
      .single()

    return NextResponse.json({
      contrato,
      locador,
      imovel,
      empresa,
    })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
