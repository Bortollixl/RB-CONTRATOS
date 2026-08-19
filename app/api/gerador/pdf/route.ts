import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { generateDocx } from '@/lib/document-template/docx-generator'
import { convertDocxToPdf, isLibreOfficeAvailable } from '@/lib/document-template/pdf-converter'
import { downloadTemplateFile } from '@/lib/document-template/template-storage'
import { readFileSync } from 'fs'
import { join } from 'path'
import { criarTemplateLaudo } from '@/lib/gerador/laudo-template'

function montarVariaveis(categoria: string, contrato: any, locador: any, locatario: any, imovel: any): Record<string, unknown> {
  const locadorNome = locador?.nome ?? ''
  const locadorCpf = locador?.cpf_cnpj ?? ''
  const locadorEndereco = locador?.endereco ?? ''
  const locadorNumero = locador?.numero ?? ''
  const locadorComplemento = locador?.complemento ?? ''
  const locadorCep = locador?.cep ?? ''
  const locadorCidade = locador?.municipio ?? ''
  const locadorUf = locador?.estado ?? ''
  const locatarioRazaoSocial = locatario?.nome ?? ''
  const locatarioCnpj = locatario?.cnpj ?? ''
  const locatarioEndereco = locatario?.endereco ?? ''
  const locatarioCep = locatario?.cep ?? ''
  const locatarioCidade = locatario?.municipio ?? ''
  const locatarioUf = locatario?.estado ?? ''
  const imovelEndereco = imovel?.endereco ?? ''
  const imovelNumero = imovel?.numero ?? ''
  const imovelComplemento = imovel?.complemento ?? ''
  const imovelCep = imovel?.cep ?? ''
  const imovelCidade = imovel?.municipio ?? ''
  const imovelUf = imovel?.estado ?? ''
  const dataAssinatura = new Date().toLocaleDateString('pt-BR')
  const variaveis: Record<string, unknown> = {}

  if (categoria === 'laudo') {
    Object.assign(variaveis, {
      LOCADOR_NOME: locadorNome,
      LOCADOR_CPF_CNPJ: locadorCpf,
      LOCADOR_ENDERECO: locadorEndereco,
      LOCADOR_NUMERO: locadorNumero,
      LOCADOR_CEP: locadorCep,
      LOCADOR_CIDADE: locadorCidade,
      LOCADOR_UF: locadorUf,
      LOCATARIA_RAZAO_SOCIAL: locatarioRazaoSocial,
      LOCATARIA_CNPJ: locatarioCnpj,
      LOCATARIA_ENDERECO: locatarioEndereco,
      LOCATARIA_CEP: locatarioCep,
      LOCATARIA_CIDADE: locatarioCidade,
      LOCATARIA_UF: locatarioUf,
      IMOVEL_ENDERECO: imovelEndereco,
      IMOVEL_NUMERO: imovelNumero,
      IMOVEL_COMPLEMENTO: imovelComplemento,
      IMOVEL_CEP: imovelCep,
      IMOVEL_CIDADE: imovelCidade,
      IMOVEL_UF: imovelUf,
      CONTRATO_DATA_INICIO: dataAssinatura,
      CONTRATO_DATA_TERMINO: dataAssinatura,
      DATA_ASSINATURA: dataAssinatura,
    })
  }

  return variaveis
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { categoria, contratoId, laudoId, dados } = body ?? {}

    if (!categoria) {
      return NextResponse.json({ error: 'Categoria é obrigatória' }, { status: 400 })
    }

    if (categoria === 'laudo' && !laudoId) {
      return NextResponse.json({ error: 'laudoId é obrigatório para categoria laudo' }, { status: 400 })
    }

    if (categoria !== 'laudo' && !contratoId) {
      return NextResponse.json({ error: 'contratoId é obrigatório para esta categoria' }, { status: 400 })
    }

    if (categoria === 'laudo') {
      const res = await fetch(new URL(request.url).origin + '/api/laudos/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ laudoId }),
      })
      if (!res.ok) {
        const error = await res.json()
        return NextResponse.json({ error: error.error || 'Erro ao gerar PDF do laudo' }, { status: res.status })
      }
      const pdfBuffer = await res.arrayBuffer()
      const fileName = `LAUDO-${laudoId}.pdf`
      return new NextResponse(pdfBuffer as unknown as BodyInit, {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${fileName}"`,
        },
      })
    }

    let variables: Record<string, unknown> = dados ?? {}
    let templateBuffer: Buffer

    try {
      templateBuffer = await downloadTemplateFile(`${categoria}/MODELO.docx`)
    } catch {
      const templatePath = join(process.cwd(), 'public', 'templates', `MODELO ${categoria === 'contrato' ? 'DO CONTRATO' : categoria === 'termo' ? 'TERMO DE RESPONSABILIDADE' : 'TERMO DE ENCERRAMENTO E QUITACAO'}.docx`)
      templateBuffer = readFileSync(templatePath)
    }

    const docxBuffer = generateDocx(templateBuffer, variables, [])
    const fileName = `${categoria}-${contratoId || Date.now()}`

    if (!(await isLibreOfficeAvailable())) {
      console.warn('LibreOffice indisponível; retornando DOCX como fallback.')
      return new NextResponse(docxBuffer as unknown as BodyInit, {
        status: 200,
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'Content-Disposition': `attachment; filename="${fileName}.docx"`,
        },
      })
    }

    try {
      const pdf = await convertDocxToPdf(docxBuffer, `${fileName}.pdf`)
      return new NextResponse(pdf.buffer as unknown as BodyInit, {
        status: 200,
        headers: {
          'Content-Type': pdf.mimeType,
          'Content-Disposition': `attachment; filename="${pdf.fileName}"`,
        },
      })
    } catch (pdfError) {
      console.error('PDF conversion failed, returning DOCX fallback:', pdfError)
      return new NextResponse(docxBuffer as unknown as BodyInit, {
        status: 200,
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'Content-Disposition': `attachment; filename="${fileName}.docx"`,
        },
      })
    }
  } catch (error) {
    console.error('Error generating PDF:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
