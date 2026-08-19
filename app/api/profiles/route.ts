import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/types/database.types'

type Perfil = Database['public']['Enums']['perfil_enum']
type ProfileInsert = Database['public']['Tables']['profiles']['Insert']
type ProfileUpdate = Database['public']['Tables']['profiles']['Update']

export async function GET() {
  try {
    const sb = await createClient()
    const { data: { user } } = await sb.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const { data, error } = await sb
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (error || !data) {
      return NextResponse.json({ profile: null }, { status: 200 })
    }

    return NextResponse.json({ profile: data })
  } catch (error) {
    console.error('[API /profiles] Erro:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const sb = await createClient()
    const { data: { user } } = await sb.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const body = await request.json()
    const { perfil } = body as { perfil?: Perfil }

    if (!perfil) {
      return NextResponse.json({ error: 'Perfil é obrigatório' }, { status: 400 })
    }

    const updateData: ProfileUpdate = {
      id: user.id,
      perfil,
      email: user.email ?? undefined,
    }

    const { data, error } = await sb
      .from('profiles')
      .upsert(updateData as any)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ profile: data })
  } catch (error) {
    console.error('[API /profiles] Erro:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
