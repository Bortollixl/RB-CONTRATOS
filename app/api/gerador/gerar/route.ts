import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { generateDocx } from '@/lib/document-template/docx-generator'
import { convertDocxToPdf } from '@/lib/document-template/pdf-converter'
import { downloadTemplateFile } from '@/lib/document-template/template-storage'
import { readFileSync } from 'fs'
import { join } from 'path'
import { criarTemplateLaudo } from '@/lib/gerador/laudo-template'

const CATEGORIA_TEMPLATE: Record<string, { storage: string; local: string }> = {
  contrato: { storage: 'contrato/MODELO.docx', local: 'MODELO DO CONTRATO.docx' },
  termo: { storage: 'termo/MODELO.docx', local: 'MODELO TERMO DE RESPONSABILIDADE.docx' },
  encerramento: { storage: 'laudo/MODELO.docx', local: 'MODELO TERMO DE ENCERRAMENTO E QUITACAO.docx' },
  laudo: { storage: 'laudo/MODELO.docx', local: 'MODELO LAUDO VISTORIA.docx' },
}

function safeNum(v: any, fallback = '') {
  if (v === null || v === undefined) return fallback
  return String(v)
}

function formatDatePt(v: any) {
  if (!v) return ''
  const d = new Date(v)
  if (Number.isNaN(d.getTime())) return safeNum(v)
  return d.toLocaleDateString('pt-BR')
}

function montarVariaveis(categoria: string, contrato: any, locador: any, locatario: any, imovel: any) {
  const locadorNome = locador?.nome ?? ''
  const locadorCpf = locador?.cpf_cnpj ?? ''
  const locadorEndereco = locador?.endereco ?? ''
  const locadorNumero = locador?.numero ?? ''
  const locadorComplemento = locador?.complemento ?? ''
  const locadorCep = locador?.cep ?? ''
  const locadorCidade = locador?.municipio ?? ''
  const locadorUf = locador?.estado ?? ''
  const locadorEmail = locador?.email ?? ''
  const locadorTelefone = locador?.telefone ?? ''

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

  const contratoNumero = safeNum(contrato?.numero)
  const contratoDataInicio = formatDatePt(contrato?.data_inicio)
  const contratoDataFim = formatDatePt(contrato?.data_termino)
  const contratoValorAluguel = safeNum(contrato?.valor_aluguel)
  const contratoValorDeposito = safeNum(contrato?.valor_deposito)
  const contratoDiaVencimento = safeNum(contrato?.dia_vencimento)
  const contratoPrazo = safeNum(contrato?.periodo_meses)
  const contratoPrimeiroPagamento = formatDatePt(contrato?.primeiro_pagamento)
  const contratoCentroCusto = safeNum(contrato?.centro_custo)
  const contratoBanco = safeNum(contrato?.banco)
  const contratoAgencia = safeNum(contrato?.agencia)
  const contratoConta = safeNum(contrato?.numero_conta)

  const dataAssinatura = formatDatePt(new Date().toISOString().split('T')[0])

  const variaveis: Record<string, unknown> = {}

  if (categoria === 'contrato') {
    Object.assign(variaveis, {
      LOCADOR_NOME: locadorNome,
      LOCADOR_CPF: locadorCpf,
      LOCADOR_ENDERECO: locadorEndereco,
      LOCADOR_NUMERO: locadorNumero,
      LOCADOR_COMPLEMENTO: locadorComplemento,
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
      CONTRATO_NUMERO: contratoNumero,
      CONTRATO_DATA_INICIO: contratoDataInicio,
      CONTRATO_DATA_TERMINO: contratoDataFim,
      CONTRATO_PRAZO_MESES: contratoPrazo,
      ALUGUEL_VALOR: contratoValorAluguel,
      ALUGUEL_VALOR_EXTENSO: contratoValorAluguel,
      ALUGUEL_BANCO: contratoBanco,
      ALUGUEL_AGENCIA: contratoAgencia,
      ALUGUEL_CONTA: contratoConta,
      ALUGUEL_DIA_VENCIMENTO: contratoDiaVencimento,
      ALUGUEL_DATA_PRIMEIRO_PAGAMENTO: contratoPrimeiroPagamento,
      CENTRO_CUSTO: contratoCentroCusto,
      CONTATO_EMAIL: locadorEmail,
      CONTATO_TELEFONE: locadorTelefone,
      CIDADE_ASSINATURA: locadorCidade,
      DATA_ASSINATURA: dataAssinatura,
      TESTEMUNHA1_NOME: '',
      TESTEMUNHA1_CPF: '',
      TESTEMUNHA2_NOME: '',
      TESTEMUNHA2_CPF: '',
    })
  }

  if (categoria === 'termo') {
    Object.assign(variaveis, {
      LOCADOR_NOME: locadorNome,
      LOCADOR_CPF_CNPJ: locadorCpf,
      LOCATARIA_RAZAO_SOCIAL: locatarioRazaoSocial,
      LOCATARIA_CNPJ: locatarioCnpj,
      LOCATARIA_ENDERECO: locatarioEndereco,
      LOCATARIA_CEP: locatarioCep,
      LOCATARIA_CIDADE: locatarioCidade,
      LOCATARIA_UF: locatarioUf,
      IMOVEL_ENDERECO: imovelEndereco,
      IMOVEL_CEP: imovelCep,
      IMOVEL_CIDADE: imovelCidade,
      IMOVEL_UF: imovelUf,
      CONTRATO_DATA_INICIO: contratoDataInicio,
      CONTRATO_DATA_TERMINO: contratoDataFim,
      CONTRATO_PRAZO_MESES: contratoPrazo,
      DATA_ASSINATURA_EXTENSO: dataAssinatura,
    })
  }

  if (categoria === 'encerramento') {
    Object.assign(variaveis, {
      LOCADOR_NOME: locadorNome,
      LOCADOR_CPF_CNPJ: locadorCpf,
      LOCATARIA_RAZAO_SOCIAL: locatarioRazaoSocial,
      LOCATARIA_CNPJ: locatarioCnpj,
      LOCATARIA_ENDERECO: locatarioEndereco,
      LOCATARIA_CEP: locatarioCep,
      LOCATARIA_CIDADE: locatarioCidade,
      LOCATARIA_UF: locatarioUf,
      IMOVEL_ENDERECO: imovelEndereco,
      IMOVEL_CEP: imovelCep,
      IMOVEL_MUNICIPIO: imovelCidade,
      IMOVEL_ESTADO: imovelUf,
      DATA_ASSINATURA: dataAssinatura,
      CONTRATO_DATA_ASSINATURA_ORIGINAL: contratoDataInicio,
    })
  }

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
      CONTRATO_DATA_INICIO: contratoDataInicio,
      CONTRATO_DATA_TERMINO: contratoDataFim,
      DATA_ASSINATURA: dataAssinatura,
    })
  }

  return variaveis
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { categoria, contratoId, laudoId } = body ?? {}

    if (!categoria) {
      return NextResponse.json({ error: 'Categoria é obrigatória' }, { status: 400 })
    }

    if (categoria === 'laudo' && !laudoId) {
      return NextResponse.json({ error: 'laudoId é obrigatório para categoria laudo' }, { status: 400 })
    }

    if (categoria !== 'laudo' && !contratoId) {
      return NextResponse.json({ error: 'contratoId é obrigatório para esta categoria' }, { status: 400 })
    }

    const templatePath = CATEGORIA_TEMPLATE[categoria]
    if (!templatePath) {
      return NextResponse.json({ error: 'Categoria inválida' }, { status: 400 })
    }

    const sb = createAdminClient()

    let variables: Record<string, unknown> = {}

    if (categoria === 'laudo' && laudoId) {
      const { data: laudo, error: laudoError } = await sb
        .from('laudos_vistoria')
        .select('*')
        .eq('id', laudoId)
        .single()

      if (laudoError || !laudo) {
        return NextResponse.json({ error: 'Laudo não encontrado' }, { status: 404 })
      }

      variables = {
        LOCADOR_NOME: laudo.locador || '',
        LOCADOR_CPF_CNPJ: '',
        LOCADOR_ENDERECO: laudo.endereco || '',
        LOCADOR_NUMERO: '',
        LOCADOR_CEP: laudo.cep || '',
        LOCADOR_CIDADE: laudo.cidade || '',
        LOCADOR_UF: laudo.estado || '',
        LOCATARIA_RAZAO_SOCIAL: laudo.locatario || '',
        LOCATARIA_CNPJ: '',
        LOCATARIA_ENDERECO: '',
        LOCATARIA_CEP: '',
        LOCATARIA_CIDADE: '',
        LOCATARIA_UF: '',
        IMOVEL_ENDERECO: laudo.endereco || '',
        IMOVEL_NUMERO: '',
        IMOVEL_COMPLEMENTO: '',
        IMOVEL_CEP: laudo.cep || '',
        IMOVEL_CIDADE: laudo.cidade || '',
        IMOVEL_UF: laudo.estado || '',
        CONTRATO_DATA_INICIO: formatDatePt(laudo.data_inicio),
        CONTRATO_DATA_TERMINO: formatDatePt(laudo.data_fim),
        DATA_ASSINATURA: formatDatePt(new Date().toISOString().split('T')[0]),
      }
    } else {
      const { data: view } = await sb
        .from('v_contratos_completo')
        .select('*')
        .eq('id', contratoId)
        .single()

      if (!view) {
        return NextResponse.json({ error: 'Contrato não encontrado' }, { status: 404 })
      }

      const { data: refs } = await sb
        .from('contratos')
        .select('locador_id,imovel_id,empresa_id')
        .eq('id', contratoId)
        .single()

      const locadorId = refs?.locador_id ?? null
      const imovelId = refs?.imovel_id ?? null
      const empresaId = refs?.empresa_id ?? null

      const { data: locador } = locadorId
        ? await sb.from('locadores').select('*').eq('id', locadorId).single()
        : { data: null }

      const { data: imovel } = imovelId
        ? await sb.from('imoveis').select('*').eq('id', imovelId).single()
        : { data: null }

      const { data: empresa } = empresaId
        ? await sb.from('empresas').select('*').eq('id', empresaId).single()
        : { data: null }

      variables = montarVariaveis(categoria, view, locador, empresa, imovel)
    }

    let templateBuffer: Buffer
    try {
      if (categoria === 'laudo') {
        templateBuffer = await criarTemplateLaudo(variables)
      } else {
        templateBuffer = await downloadTemplateFile(templatePath.storage)
      }
    } catch {
      const localPath = join(process.cwd(), 'public', 'templates', templatePath.local)
      templateBuffer = readFileSync(localPath)
    }

    const docxBuffer = generateDocx(templateBuffer, variables, [])

    const fileName = `${categoria}-${categoria === 'laudo' ? laudoId : safeNum(view?.numero, contratoId || Date.now())}.pdf`
    const pdf = await convertDocxToPdf(docxBuffer, fileName)

    return new NextResponse(pdf.buffer as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': pdf.mimeType,
        'Content-Disposition': `attachment; filename="${pdf.fileName}"`,
      },
    })
  } catch (error) {
    console.error('Error generating document from contract:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
