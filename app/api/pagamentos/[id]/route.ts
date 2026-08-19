import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { ASAAS_BASE_URL } from '@/lib/asaas'

export const dynamic = 'force-dynamic'

const STATUS_MAP: Record<string, string> = {
  PENDING: 'PENDING',
  RECEIVED: 'RECEIVED',
  OVERDUE: 'OVERDUE',
  CONFIRMED: 'CONFIRMED',
  CANCELLED: 'CANCELLED',
  REFUNDED: 'REFUNDED',
}

async function asaasGet(paymentId: string) {
  const key = process.env.ASAAS_API_KEY
  if (!key || key === 'sua_api_key_aqui') throw new Error('ASAAS_API_KEY no configurada')
  const res = await fetch(`${ASAAS_BASE_URL}/payments/${paymentId}`, {
    headers: { access_token: key, 'User-Agent': 'rb-contratos/1.0' },
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(`Asaas ${res.status}`)
  return res.json()
}

// GET /api/pagamentos/[id]  -> consulta status atual no Asaas
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const sb = await createClient()
  const { data: pg, error } = await sb.from('pagamentos').select('*').eq('id', id).single()
  if (error || !pg) return NextResponse.json({ error: 'Pagamento no encontrado' }, { status: 404 })

  if (pg.asaas_payment_id) {
    try {
      const remote = await asaasGet(pg.asaas_payment_id)
      const novoStatus = STATUS_MAP[remote.status] ?? pg.status
      if (novoStatus !== pg.status) {
        await sb.from('pagamentos').update({
          status: novoStatus,
          data_pagamento: remote.paymentDate ?? (novoStatus === 'RECEIVED' ? new Date().toISOString() : null),
        }).eq('id', id)
        pg.status = novoStatus
      }
    } catch {
      // mantém status local se a consulta falhar
    }
  }
  return NextResponse.json({ pagamento: pg })
}

// PATCH /api/pagamentos/[id]  -> cancela no Asaas e atualiza local
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { action } = await req.json().catch(() => ({ action: 'cancel' }))

  const sb = await createClient()
  const { data: pg, error } = await sb.from('pagamentos').select('*').eq('id', id).single()
  if (error || !pg) return NextResponse.json({ error: 'Pagamento no encontrado' }, { status: 404 })

  if (action === 'cancel' && pg.asaas_payment_id) {
    const key = process.env.ASAAS_API_KEY
    if (key && key !== 'sua_api_key_aqui') {
      await fetch(`${ASAAS_BASE_URL}/payments/${pg.asaas_payment_id}/cancel`, {
        method: 'POST',
        headers: { access_token: key, 'Content-Type': 'application/json', 'User-Agent': 'rb-contratos/1.0' },
        body: JSON.stringify({}),
      }).catch(() => null)
    }
    const { error: uErr } = await sb.from('pagamentos').update({ status: 'CANCELLED' }).eq('id', id)
    if (uErr) return NextResponse.json({ error: uErr.message }, { status: 500 })
    return NextResponse.json({ ok: true, status: 'CANCELLED' })
  }

  return NextResponse.json({ error: 'ao no suportada' }, { status: 400 })
}
