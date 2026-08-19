import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const sb = await createClient()
    const body = await request.json()

    const {
      userId,
      titulo,
      mensagem,
      tipo,
      link,
      url,
    } = body as {
      userId: string
      titulo: string
      mensagem: string
      tipo?: string
      link?: string
      url?: string
    }

    const { data: subscriptions, error: subError } = await sb
      .from('push_subscriptions')
      .select('subscription')
      .eq('user_id', userId)

    if (subError || !subscriptions || subscriptions.length === 0) {
      console.log('[Push] Nenhuma subscription encontrada para usuário:', userId)
      return NextResponse.json({ success: true, sent: 0 })
    }

    const webPushPayload = {
      notification: {
        title: titulo || 'Nova notificação',
        body: mensagem,
        icon: '/images/notificacao-icon.png',
        badge: '/images/notificacao-badge.png',
        data: {
          tipo,
          link: link || '/dashboard',
          url: url || (link ? `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}${link}` : '/dashboard'),
        },
      },
    }

    const results = await Promise.allSettled(
      subscriptions.map(async (sub: any) => {
        try {
          const response = await fetch(sub.subscription.endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'TTL': '86400',
            },
            body: JSON.stringify(webPushPayload),
          })

          if (!response.ok) {
            const errorText = await response.text()
            console.error('[Push] Falha no web push:', response.status, errorText)
            if (response.status === 410 || response.status === 404) {
              await sb.from('push_subscriptions').delete().eq('user_id', userId)
            }
          }
        } catch (error) {
          console.error('[Push] Erro no web push:', error)
        }
      })
    )

    const sent = results.filter((r) => r.status === 'fulfilled').length

    if (process.env.NOVU_API_KEY) {
      try {
        await fetch(`${process.env.NOVU_API_URL || 'https://api.novu.co/v1'}/events/trigger`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `ApiKey ${process.env.NOVU_API_KEY}`,
          },
          body: JSON.stringify({
            name: 'notificacao-contrato',
            to: [{ subscriberId: userId }],
            payload: {
              titulo,
              mensagem,
              tipo,
              link: url || link || '/dashboard',
            },
          }),
        })
      } catch (error) {
        console.error('[NOVU] Erro ao enviar:', error)
      }
    }

    return NextResponse.json({ success: true, sent })
  } catch (error) {
    console.error('[API /push] Erro:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
