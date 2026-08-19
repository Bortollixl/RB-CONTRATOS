import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/types/database.types'

type PushSubscriptionInsert = Database['public']['Tables']['push_subscriptions']['Insert']

export async function POST(request: NextRequest) {
  try {
    const sb = await createClient()
    const { data: { user } } = await sb.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const body = await request.json()
    const { subscription } = body as { subscription: any }

    if (!subscription) {
      return NextResponse.json({ error: 'Subscription é obrigatória' }, { status: 400 })
    }

    const insertData: PushSubscriptionInsert = {
      user_id: user.id,
      subscription: subscription,
      updated_at: new Date().toISOString(),
    }

    const { error } = await sb
      .from('push_subscriptions')
      .upsert(insertData as any, {
        onConflict: 'user_id',
      })

    if (error) {
      console.error('[API /push/subscribe] Erro:', error)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[API /push/subscribe] Erro:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
