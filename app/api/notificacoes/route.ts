import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { NotificationService } from '@/lib/notifications/service'
import type { NotificationType, NotificationPriority } from '@/lib/notifications/constants'

export async function GET(request: NextRequest) {
  try {
    const sb = await createClient()
    const { data: { user } } = await sb.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '0')
    const limit = parseInt(searchParams.get('limit') || '20')
    const unreadOnly = searchParams.get('unread') === 'true'

    let query = sb
      .from('notificacoes')
      .select('*', { count: 'exact' })
      .eq('user_id', user.id)
      .order('criado_em', { ascending: false })
      .range(page * limit, (page + 1) * limit - 1)

    if (unreadOnly) {
      query = query.eq('lida', false)
    }

    const { data, error, count } = await query
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    return NextResponse.json({
      notificacoes: data || [],
      total: count || 0,
      page,
      hasMore: (data?.length || 0) === limit,
    })
  } catch (error) {
    console.error('[API /notificacoes] Erro:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const sb = await createClient()
    const { data: { user } } = await sb.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const body = await request.json()
    const { tipo, titulo, mensagem, link, prioridade, dados } = body as {
      tipo: NotificationType
      titulo?: string
      mensagem?: string
      link?: string
      prioridade?: NotificationPriority
      dados?: Record<string, any>
    }

    if (!tipo) {
      return NextResponse.json({ error: 'Tipo é obrigatório' }, { status: 400 })
    }

    const notification = await NotificationService.create({
      userId: user.id,
      tipo,
      titulo,
      mensagem,
      link,
      prioridade: prioridade || 'media',
      dados,
    })

    if (!notification) {
      return NextResponse.json({ error: 'Erro ao criar notificação' }, { status: 500 })
    }

    return NextResponse.json({ notificacao: notification }, { status: 201 })
  } catch (error) {
    console.error('[API /notificacoes] Erro:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
