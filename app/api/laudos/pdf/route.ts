import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { PDFDocument, rgb } from 'pdf-lib'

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

    const pdfDoc = await PDFDocument.create()
    const page = pdfDoc.addPage([842, 595])

    let y = 40
    const margin = 40
    const usableWidth = 842 - margin * 2

    const font = await pdfDoc.embedFont('Helvetica')
    const boldFont = await pdfDoc.embedFont('Helvetica-Bold')

    page.drawText('LAUDO DE VISTORIA DE IMÓVEL', { x: margin, y, size: 18, font: boldFont })
    y += 30
    page.drawText(laudo.nome_documento || 'LAUDO-VISTORIA', { x: margin, y, size: 10, font })
    y += 25

    const locadorNome = view.locador_nome || ''
    const locatarioNome = view.empresa_nome || ''
    const endereco = [view.imovel_endereco, view.imovel_numero].filter(Boolean).join(', ')
    const cidade = view.imovel_municipio || ''
    const estado = view.imovel_estado || ''
    const cep = view.imovel_cep || ''
    const dataInicio = view.data_inicio || ''
    const dataFim = view.data_termino || ''
    const dataLaudo = laudo.created_at ? new Date(laudo.created_at).toLocaleDateString('pt-BR') : ''

    const drawField = (label: string, value: string) => {
      page.drawText(label, { x: margin, y, size: 10, font: boldFont })
      page.drawText(value, { x: margin + 120, y, size: 10, font, maxWidth: usableWidth - 120 })
      y += 18
    }

    drawField('Locador:', locadorNome)
    drawField('Locatário:', locatarioNome)
    drawField('Endereço:', endereco)
    drawField('Cidade:', cidade)
    drawField('Estado:', estado)
    drawField('CEP:', cep)
    drawField('Início:', dataInicio)
    drawField('Término:', dataFim)

    y += 15
    page.drawText('Descrição do Imóvel (Cômodos e Ambientes) - Quantidade', { x: margin, y, size: 12, font: boldFont })
    y += 20

    const headers = ['Quarto', 'Quarto Suíte', 'Cozinha', 'Área', 'Banheiro', 'Sala', 'Vagas Garagem']
    const values = [
      safeNum(laudo.qto_simples),
      safeNum(laudo.qto_suite),
      safeNum(laudo.cozinha),
      safeNum(laudo.area_servico),
      safeNum(laudo.banheiro_social),
      safeNum(laudo.sala),
      safeNum(laudo.vagas_garagem),
    ]
    const colWidth = usableWidth / headers.length

    headers.forEach((text, i) => {
      const x = margin + i * colWidth
      page.drawText(text, { x: x + 4, y, size: 9, font: boldFont, maxWidth: colWidth - 8 })
      page.drawRectangle({ x, y: y - 2, width: colWidth, height: 16, borderColor: rgb(0,0,0), borderWidth: 1 })
    })
    y += 16

    values.forEach((text, i) => {
      const x = margin + i * colWidth
      page.drawText(text, { x: x + 4, y, size: 9, font, maxWidth: colWidth - 8 })
      page.drawRectangle({ x, y: y - 2, width: colWidth, height: 16, borderColor: rgb(0,0,0), borderWidth: 1 })
    })
    y += 25

    page.drawText('Avaliação das Condições do Imóvel', { x: margin, y, size: 12, font: boldFont })
    y += 20

    const conditions = [
      { label: 'Imóvel Limpo', field: 'imovel_limpo' },
      { label: 'Pintura Nova', field: 'pintura_nova' },
      { label: 'Fechaduras', field: 'fechaduras_funcionando' },
      { label: 'Chaves nas Portas', field: 'chaves_nas_portas' },
      { label: 'Vidros', field: 'vidros_perfeito_estado' },
      { label: 'Chuveiro Elétrico', field: 'chuveiro_eletrico' },
      { label: 'Lâmpadas', field: 'lampadas_funcionando' },
      { label: 'Tampas de Caixa de Luz/Tomadas', field: 'tampas_caixa_luz' },
      { label: 'Descarga', field: 'descarga_funcionando' },
      { label: 'Torneiras', field: 'torneiras_funcionando' },
      { label: 'Boias da Caixa d\'Água', field: 'boias_caixa_agua' },
      { label: 'Louças Sanitárias', field: 'loucas_sanitarias' },
      { label: 'Armários', field: 'armarios_perfeito_estado' },
      { label: 'Piso', field: 'piso_perfeito_estado' },
      { label: 'Rodapé', field: 'rodape_perfeito_estado' },
      { label: 'Goteiras', field: 'goteiras' },
    ]

    const condColWidths = [140, 40, 40, 40, 220]
    const condHeaders = ['Item Avaliado', 'Sim', 'Não', 'N/A', 'Observações']
    let condX = margin
    condHeaders.forEach((text, i) => {
      page.drawText(text, { x: condX + 4, y, size: 9, font: boldFont, maxWidth: condColWidths[i] - 8 })
      page.drawRectangle({ x: condX, y: y - 2, width: condColWidths[i], height: 16, borderColor: rgb(0,0,0), borderWidth: 1 })
      condX += condColWidths[i]
    })
    y += 16

    conditions.forEach(({ label, field }) => {
      const val = laudo[field] || ''
      const sim = val === 'SIM'
      const nao = val === 'NAO'
      const na = val === 'NA'
      const obs = safeNum(laudo[`obs_${field}`])

      condX = margin
      page.drawText(label, { x: condX + 4, y, size: 9, font, maxWidth: condColWidths[0] - 8 })
      page.drawRectangle({ x: condX, y: y - 2, width: condColWidths[0], height: 16, borderColor: rgb(0,0,0), borderWidth: 1 })
      condX += condColWidths[0]

      page.drawText(sim ? 'X' : '', { x: condX + 4, y, size: 9, font, maxWidth: condColWidths[1] - 8 })
      page.drawRectangle({ x: condX, y: y - 2, width: condColWidths[1], height: 16, borderColor: rgb(0,0,0), borderWidth: 1 })
      condX += condColWidths[1]

      page.drawText(nao ? 'X' : '', { x: condX + 4, y, size: 9, font, maxWidth: condColWidths[2] - 8 })
      page.drawRectangle({ x: condX, y: y - 2, width: condColWidths[2], height: 16, borderColor: rgb(0,0,0), borderWidth: 1 })
      condX += condColWidths[2]

      page.drawText(na ? 'X' : '', { x: condX + 4, y, size: 9, font, maxWidth: condColWidths[3] - 8 })
      page.drawRectangle({ x: condX, y: y - 2, width: condColWidths[3], height: 16, borderColor: rgb(0,0,0), borderWidth: 1 })
      condX += condColWidths[3]

      page.drawText(obs, { x: condX + 4, y, size: 9, font, maxWidth: condColWidths[4] - 8 })
      page.drawRectangle({ x: condX, y: y - 2, width: condColWidths[4], height: 16, borderColor: rgb(0,0,0), borderWidth: 1 })

      y += 18
    })

    y += 20
    page.drawText('Data:', { x: margin, y, size: 10, font: boldFont })
    page.drawText(dataLaudo, { x: margin + 50, y, size: 10, font })
    y += 40

    page.drawText('Locador(a)', { x: margin, y, size: 10, font: boldFont })
    page.drawText('Representante da Empresa', { x: margin + 300, y, size: 10, font: boldFont })

    const pdfBytes = await pdfDoc.save()
    const fileName = `LAUDO-${(laudo.nome_documento || laudo.id).replace(/[^a-zA-Z0-9À-ú \-]/g, '')}.pdf`

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${fileName}"`,
      },
    })
  } catch (error) {
    console.error('Error generating laudo PDF:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
