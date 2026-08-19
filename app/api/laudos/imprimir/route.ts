import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { readFileSync } from 'fs'
import { join } from 'path'

function safeNum(v: any, fallback = '') {
  if (v === null || v === undefined) return fallback
  return String(v)
}

export async function POST(request: NextRequest) {
  try {
    const { laudoId } = await request.json()
    if (!laudoId) {
      return NextResponse.json({ error: 'laudoId é obrigatório' }, { status: 400 })
    }

    const sb = createAdminClient()

    const { data: laudo, error: laudoError } = await sb
      .from('laudos_vistoria')
      .select('*')
      .eq('id', laudoId)
      .single()

    if (laudoError || !laudo) {
      return NextResponse.json({ error: 'Laudo não encontrado' }, { status: 404 })
    }

    const { data: view } = await sb
      .from('v_contratos_completo')
      .select('*')
      .eq('id', laudo.contrato_id)
      .single()

    if (!view) {
      return NextResponse.json({ error: 'Contrato não encontrado' }, { status: 404 })
    }

    const htmlTemplatePath = join(process.cwd(), 'public', 'templates', 'laudo-vistoria.html')
    const cssTemplatePath = join(process.cwd(), 'public', 'templates', 'laudo-vistoria.css')

    let html = readFileSync(htmlTemplatePath, 'utf-8')
    const css = readFileSync(cssTemplatePath, 'utf-8')

    const replace = (key: string, value: string) => {
      const escaped = value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      html = html.replaceAll(`{{${key}}}`, escaped)
    }

    replace('locador', view.locador_nome || '')
    replace('locatario', view.empresa_nome || '')
    replace('endereco', [view.imovel_endereco, view.imovel_numero].filter(Boolean).join(', ') || '')
    replace('cidade', view.imovel_municipio || '')
    replace('estado', view.imovel_estado || '')
    replace('cep', view.imovel_cep || '')
    replace('data_inicio', view.data_inicio || '')
    replace('data_fim', view.data_termino || '')
    replace('qt_quarto_simples', safeNum(laudo.qto_simples))
    replace('qt_quarto_suite', safeNum(laudo.qto_suite))
    replace('qt_cozinha', safeNum(laudo.cozinha))
    replace('qt_area_servico', safeNum(laudo.area_servico))
    replace('qt_banheiro_social', safeNum(laudo.banheiro_social))
    replace('qt_sala', safeNum(laudo.sala))
    replace('qt_vagas_garagem', safeNum(laudo.vagas_garagem))
    replace('nome_documento', laudo.nome_documento || 'LAUDO-VISTORIA')

    const conditions = [
      { key: 'imovel_limpo', field: 'imovel_limpo' },
      { key: 'pintura_nova', field: 'pintura_nova' },
      { key: 'fechaduras', field: 'fechaduras_funcionando' },
      { key: 'chaves', field: 'chaves_nas_portas' },
      { key: 'vidros', field: 'vidros_perfeito_estado' },
      { key: 'chuveiro', field: 'chuveiro_eletrico' },
      { key: 'lampadas', field: 'lampadas_funcionando' },
      { key: 'tampas', field: 'tampas_caixa_luz' },
      { key: 'descarga', field: 'descarga_funcionando' },
      { key: 'torneiras', field: 'torneiras_funcionando' },
      { key: 'boias', field: 'boias_caixa_agua' },
      { key: 'loucas', field: 'loucas_sanitarias' },
      { key: 'armarios', field: 'armarios_perfeito_estado' },
      { key: 'piso', field: 'piso_perfeito_estado' },
      { key: 'rodape', field: 'rodape_perfeito_estado' },
      { key: 'goteiras', field: 'goteiras' },
    ]

    conditions.forEach(({ key, field }) => {
      const val = laudo[field] || ''
      if (val === 'SIM') {
        html = html.replaceAll(`name="cond_${key}" value="sim"`, `name="cond_${key}" value="sim" checked`)
      } else if (val === 'NAO') {
        html = html.replaceAll(`name="cond_${key}" value="nao"`, `name="cond_${key}" value="nao" checked`)
      } else if (val === 'NA') {
        html = html.replaceAll(`name="cond_${key}" value="na"`, `name="cond_${key}" value="na" checked`)
      }
      replace(`obs_${key}`, laudo[`obs_${field}`] || '')
    })

    const dataLaudo = laudo.created_at ? new Date(laudo.created_at).toLocaleDateString('pt-BR') : ''
    replace('data_laudo', dataLaudo)

    html = html.replace(/<link[^>]*laudo-vistoria\.css[^>]*>/i, '')
    if (html.includes('</head>')) {
      html = html.replace('</head>', `<style>${css}</style></head>`)
    } else {
      html = `<style>${css}</style>` + html
    }
    html = html.replace(/\{\{.*?\}\}/g, '')

    const fotosGerais = Array.isArray(laudo.fotos) ? laudo.fotos : []
    const fotosItens = laudo.fotos_itens && typeof laudo.fotos_itens === 'object' ? laudo.fotos_itens : {}

    const todasFotos = [...fotosGerais]
    const fotosOrdenadasPorItem = conditions.flatMap(({ key, label }) => {
      const arr = fotosItens[key] || []
      return arr.map((url: string) => ({ url, label }))
    })
    const todasAsFotos = [...todasFotos, ...fotosOrdenadasPorItem]

    const fotosPageStyle = `
      .fotos-page { page-break-before: always; break-inside: avoid; width: 297mm; height: 210mm; padding: 4mm; box-sizing: border-box; }
      .fotos-grid { display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(4, 1fr); gap: 2px; width: 100%; height: 100%; }
      .foto-item { position: relative; width: 100%; height: 100%; min-width: 0; min-height: 0; overflow: hidden; }
      .foto-item img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .foto-title { position: absolute; top: 3px; left: 4px; z-index: 2; font-weight: 700; font-size: 9px; text-transform: uppercase; color: #000; background: rgba(255,255,255,0.85); padding: 2px 5px; border-radius: 2px; }
    `
    let fotosPageHtml = ''
    if (todasAsFotos.length > 0) {
      fotosPageHtml = `<div class="fotos-page"><div class="fotos-grid">`
      todasAsFotos.forEach((f) => {
        fotosPageHtml += `<div class="foto-item">`
        fotosPageHtml += `<img src="${f.url || f}" alt="${f.label || 'Foto do imóvel'}">`
        const title = f.label ? f.label.toUpperCase() : 'FOTO'
        fotosPageHtml += `<div class="foto-title">${title}</div>`
        fotosPageHtml += `</div>`
      })
      fotosPageHtml += '</div></div>'
    }

    const printCssExtra = `<style>${fotosPageStyle}</style>`
    html = html.replace(/<\/body>/i, printCssExtra + fotosPageHtml + '</body>')

    return NextResponse.json({ html })
  } catch (error) {
    console.error('Error generating laudo print:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
