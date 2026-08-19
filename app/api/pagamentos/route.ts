import { NextRequest, NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { upsertAsaasCustomer, createAsaasPayment } from '@/lib/asaas'

export const dynamic = 'force-dynamic'

// GET /api/pagamentos?status=PENDING
export async function GET(req: NextRequest) {
  try {
  const sb = createAdminClient()
  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status')

  let q = sb.from('v_pagamentos').select('*').order('vencimento', { ascending: true })
  if (status) q = q.eq('status', status)

  const { data, error } = await q
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ pagamentos: data ?? [] })
  } catch (e: any) {
    console.error('[GET /api/pagamentos]', e)
    return NextResponse.json({ error: e?.message ?? 'erro' }, { status: 500 })
  }
}

// POST /api/pagamentos  -> gera cobrana no Asaas + salva no banco
export async function POST(req: NextRequest) {
  try {
    const { contrato_id, vencimento, valor, descricao } = await req.json()

    if (!contrato_id || !vencimento) {
      return NextResponse.json({ error: 'contrato_id e vencimento so obrigatarios' }, { status: 400 })
    }

    const sb = createAdminClient()

    const { data: contrato, error: cErr } = await sb
      .from('v_contratos_completo')
      .select('id, numero, valor_aluguel, locador_nome, locador_cpf_cnpj, locador_email, locador_telefone')
      .eq('id', contrato_id)
      .single()

    if (cErr || !contrato) {
      return NextResponse.json({ error: 'Contrato no encontrado' }, { status: 404 })
    }

    const { data: { user } } = await createClient().then(c => c.auth.getUser())
    const userId = user?.id

    // 1. Garante cliente no Asaas
    const cust = await upsertAsaasCustomer({
      nome: contrato.locador_nome,
      cpfCnpj: contrato.locador_cpf_cnpj,
      email: contrato.locador_email,
      telefone: contrato.locador_telefone,
    })
    if (!cust.id) {
      return NextResponse.json({ error: `Erro Asaas (cliente): ${cust.error}` }, { status: 502 })
    }

    // 2. Gera cobrana avulsa (boleto + PIX)
    const valorFinal = Number(valor ?? contrato.valor_aluguel)
    const desc = descricao || `Aluguel ${contrato.numero} - vencimento ${vencimento}`
    const pay = await createAsaasPayment({
      customerId: cust.id,
      valor: valorFinal,
      vencimento,
      descricao: desc,
      contratoId: contrato.id,
      numeroContrato: contrato.numero,
    })
    if (pay.error || pay.payments.length === 0) {
      return NextResponse.json({ error: `Erro Asaas (cobrana): ${pay.error}` }, { status: 502 })
    }

    // 3. Salva registros no banco (um por tipo de cobrana)
    const inserts = pay.payments.map((pt: any) => ({
      contrato_id,
      asaas_payment_id: pt.id,
      asaas_customer_id: cust.id,
      tipo_cobranca: pt.billingType,
      valor: valorFinal,
      vencimento,
      descricao: desc,
      invoice_url: pt.invoiceUrl || pt.bankSlipUrl || null,
      pix_payload: pt.pixQrCode || null,
      criado_por: userId,
    }))

    const { data: saved, error: iErr } = await sb.from('pagamentos').insert(inserts).select()
    if (iErr) {
      return NextResponse.json({ error: iErr.message }, { status: 500 })
    }

    return NextResponse.json({ ok: true, pagamentos: saved })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? 'Erro interno' }, { status: 500 })
  }
}
