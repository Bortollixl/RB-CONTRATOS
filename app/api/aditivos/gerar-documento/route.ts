import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { aditivo_id } = body ?? {}

    if (!aditivo_id) {
      return NextResponse.json({ error: 'ID do aditivo é obrigatório.' }, { status: 400 })
    }

    const sb = await createClient()
    const { data: aditivo, error: aditivoError } = await sb
      .from('aditivos')
      .select('*, contratos!inner(*)')
      .eq('id', aditivo_id)
      .single()

    if (aditivoError || !aditivo) {
      return NextResponse.json({ error: 'Aditivo não encontrado.' }, { status: 404 })
    }

    const contrato = (aditivo as any).contratos

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Aditivo de Contrato</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; color: #111; }
          h1 { font-size: 18px; text-transform: uppercase; margin-bottom: 16px; }
          .section { margin-bottom: 24px; }
          .label { font-size: 10px; text-transform: uppercase; color: #666; margin-bottom: 4px; }
          .value { font-size: 14px; margin-bottom: 12px; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
          .box { background: #f5f5f5; padding: 12px; border-radius: 8px; }
        </style>
      </head>
      <body>
        <h1>Aditivo de Contrato</h1>

        <div class="section">
          <div class="label">Contrato</div>
          <div class="value">${contrato?.numero ?? ''} — ${contrato?.locador_nome ?? ''}</div>
        </div>

        <div class="grid">
          <div class="box">
            <div class="label">Tipo</div>
            <div class="value">${aditivo.tipo_aditivo}</div>
          </div>
          <div class="box">
            <div class="label">Data</div>
            <div class="value">${aditivo.data_aditivo}</div>
          </div>
          <div class="box">
            <div class="label">Número</div>
            <div class="value">${aditivo.numero_aditivo ?? ''}</div>
          </div>
          <div class="box">
            <div class="label">Status</div>
            <div class="value">${aditivo.status}</div>
          </div>
        </div>

        ${aditivo.descricao ? `
          <div class="section">
            <div class="label">Descrição</div>
            <div class="value">${aditivo.descricao}</div>
          </div>
        ` : ''}

        ${aditivo.valor_devido ? `
          <div class="section">
            <div class="label">Valor Devido</div>
            <div class="value">R$ ${Number(aditivo.valor_devido).toFixed(2)}</div>
          </div>
        ` : ''}

        ${(aditivo.novo_banco || aditivo.nova_agencia || aditivo.nova_conta) ? `
          <div class="section">
            <div class="label">Dados Bancários</div>
            <div class="value">
              ${aditivo.novo_banco ? `Banco: ${aditivo.novo_banco}<br>` : ''}
              ${aditivo.nova_agencia ? `Agência: ${aditivo.nova_agencia}<br>` : ''}
              ${aditivo.nova_conta ? `Conta: ${aditivo.nova_conta}<br>` : ''}
              ${aditivo.novo_tipo_conta ? `Tipo: ${aditivo.novo_tipo_conta}<br>` : ''}
            </div>
          </div>
        ` : ''}

        ${(aditivo.endereco_cep || aditivo.endereco_logradouro) ? `
          <div class="section">
            <div class="label">Novo Endereço</div>
            <div class="value">
              ${aditivo.endereco_cep ? `CEP: ${aditivo.endereco_cep}<br>` : ''}
              ${aditivo.endereco_logradouro ? `Logradouro: ${aditivo.endereco_logradouro}, ${aditivo.endereco_numero ?? ''}<br>` : ''}
              ${aditivo.endereco_complemento ? `Complemento: ${aditivo.endereco_complemento}<br>` : ''}
              ${aditivo.endereco_bairro ? `Bairro: ${aditivo.endereco_bairro}<br>` : ''}
              ${aditivo.endereco_municipio ? `Município: ${aditivo.endereco_municipio}/${aditivo.endereco_estado ?? ''}<br>` : ''}
            </div>
          </div>
        ` : ''}

        ${(aditivo.cnpj_atual || aditivo.novo_cnpj) ? `
          <div class="section">
            <div class="label">Dados da Incorporação</div>
            <div class="value">
              ${aditivo.cnpj_atual ? `CNPJ Atual: ${aditivo.cnpj_atual}<br>` : ''}
              ${aditivo.novo_cnpj ? `Novo CNPJ: ${aditivo.novo_cnpj}<br>` : ''}
              ${aditivo.razao_social_atual ? `Razão Social Atual: ${aditivo.razao_social_atual}<br>` : ''}
              ${aditivo.razao_social_nova ? `Nova Razão Social: ${aditivo.razao_social_nova}<br>` : ''}
              ${aditivo.dados_incorporacao ? `Detalhes: ${aditivo.dados_incorporacao}<br>` : ''}
            </div>
          </div>
        ` : ''}

        ${(aditivo.testemunha1_nome || aditivo.testemunha2_nome) ? `
          <div class="section">
            <div class="label">Testemunhas</div>
            <div class="value">
              ${aditivo.testemunha1_nome ? `Testemunha 1: ${aditivo.testemunha1_nome} (${aditivo.testemunha1_cpf ?? ''})<br>` : ''}
              ${aditivo.testemunha2_nome ? `Testemunha 2: ${aditivo.testemunha2_nome} (${aditivo.testemunha2_cpf ?? ''})<br>` : ''}
            </div>
          </div>
        ` : ''}
      </body>
      </html>
    `

    return NextResponse.json({ success: true, html })
  } catch (error) {
    console.error('Erro ao gerar documento do aditivo:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
