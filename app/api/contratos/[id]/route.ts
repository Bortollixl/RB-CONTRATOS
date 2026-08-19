import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

const JOSINEI_ID = '23fb713d-fc97-4f1f-bcf0-7994d0fd2e9f'

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const sb = await createClient()
    const { data: { user } } = await sb.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    if (user.id !== JOSINEI_ID) {
      return NextResponse.json({ error: 'Sem permissão para excluir contratos' }, { status: 403 })
    }

    const { error: deleteMoradores } = await sb.from('moradores').delete().eq('contrato_id', id)
    if (deleteMoradores) {
      return NextResponse.json({ error: deleteMoradores.message }, { status: 500 })
    }

    const { error: deleteTermosMoradia } = await sb.from('termos_moradia').delete().eq('contrato_id', id)
    if (deleteTermosMoradia) {
      return NextResponse.json({ error: deleteTermosMoradia.message }, { status: 500 })
    }

    const { error } = await sb.from('contratos').delete().eq('id', id)
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
