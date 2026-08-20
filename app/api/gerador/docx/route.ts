import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { generateDocx } from '@/lib/document-template/docx-generator'
import { downloadTemplateFile } from '@/lib/document-template/template-storage'
import { readFileSync } from 'fs'
import { join } from 'path'
import { criarTemplateLaudo } from '@/lib/gerador/laudo-template'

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

function montarVariaveis(categoria: string, contrato: any, locador: any, locatario: any, imovel: any): Record<string, unknown> {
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

  if (categoria === 'contrato') {
    const contratoNumero = safeNum(contrato?.numero)
    const contratoDataInicio = formatDatePt(contrato?.data_inicio)
    const contratoDataFim = formatDatePt(contrato?.data_termino)
    const contratoPrazo = safeNum(contrato?.periodo_meses)
    const contratoValorAluguel = safeNum(contrato?.valor_aluguel)
    const contratoValorDeposito = safeNum(contrato?.valor_deposito)
    const contratoDiaVencimento = safeNum(contrato?.dia_vencimento)
    const contratoPrimeiroPagamento = formatDatePt(contrato?.primeiro_pagamento)
    const contratoCentroCusto = safeNum(contrato?.centro_custo)
    const contratoBanco = safeNum(contrato?.banco)
    const contratoAgencia = safeNum(contrato?.agencia)
    const contratoConta = safeNum(contrato?.numero_conta)
    const dataAssinatura = formatDatePt(new Date().toISOString().split('T')[0])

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
    const dataAssinatura = formatDatePt(new Date().toISOString().split('T')[0])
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
      CONTRATO_DATA_INICIO: formatDatePt(contrato?.data_inicio),
      CONTRATO_DATA_TERMINO: formatDatePt(contrato?.data_termino),
      CONTRATO_PRAZO_MESES: safeNum(contrato?.periodo_meses),
      DATA_ASSINATURA_EXTENSO: dataAssinatura,
    })
  }

  if (categoria === 'encerramento') {
    const dataAssinatura = formatDatePt(new Date().toISOString().split('T')[0])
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
      CONTRATO_DATA_ASSINATURA_ORIGINAL: formatDatePt(contrato?.data_inicio),
    })
  }

  return variaveis
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { categoria, contratoId, dados } = body ?? {}

    if (!categoria) {
      return NextResponse.json({ error: 'Categoria é obrigatória' }, { status: 400 })
    }

    let variables: Record<string, unknown> = dados ?? {}
    let templateBuffer: Buffer

    try {
      if (categoria === 'laudo') {
        if (Object.keys(variables).length === 0 && contratoId) {
          const sb = createAdminClient()
          const { data: view } = await sb.from('v_contratos_completo').select('*').eq('id', contratoId).single()
          const { data: refs } = await sb.from('contratos').select('locador_id,imovel_id,empresa_id').eq('id', contratoId).single()
          const locadorId = refs?.locador_id ?? null
          const imovelId = refs?.imovel_id ?? null
          const { data: locador } = locadorId ? await sb.from('locadores').select('*').eq('id', locadorId).single() : { data: null }
          const { data: imovel } = imovelId ? await sb.from('imoveis').select('*').eq('id', imovelId).single() : { data: null }
          const empresaId = refs?.empresa_id ?? null
          const { data: empresa } = empresaId ? await sb.from('empresas').select('*').eq('id', empresaId).single() : { data: null }
          variables = montarVariaveis(categoria, view, locador, empresa, imovel)
        }
        templateBuffer = await criarTemplateLaudo(variables)
      } else {
        if (Object.keys(variables).length === 0 && contratoId) {
          const sb = createAdminClient()
          const { data: view } = await sb.from('v_contratos_completo').select('*').eq('id', contratoId).single()
          const { data: refs } = await sb.from('contratos').select('locador_id,imovel_id,empresa_id').eq('id', contratoId).single()
          const locadorId = refs?.locador_id ?? null
          const imovelId = refs?.imovel_id ?? null
          const { data: locador } = locadorId ? await sb.from('locadores').select('*').eq('id', locadorId).single() : { data: null }
          const { data: imovel } = imovelId ? await sb.from('imoveis').select('*').eq('id', imovelId).single() : { data: null }
          const empresaId = refs?.empresa_id ?? null
          const { data: empresa } = empresaId ? await sb.from('empresas').select('*').eq('id', empresaId).single() : { data: null }
          variables = montarVariaveis(categoria, view, locador, empresa, imovel)
        }
        templateBuffer = await downloadTemplateFile(`${categoria}/MODELO.docx`)
      }
    } catch {
      const templatePath = join(process.cwd(), 'public', 'templates', `MODELO ${categoria === 'contrato' ? 'DO CONTRATO' : categoria === 'termo' ? 'TERMO DE RESPONSABILIDADE' : 'TERMO DE ENCERRAMENTO E QUITACAO'}.docx`)
      templateBuffer = readFileSync(templatePath)
    }

    const docxBuffer = generateDocx(templateBuffer, variables, [])

    return new NextResponse(docxBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${categoria}-${contratoId || Date.now()}.docx"`,
      },
    })
  } catch (error) {
    console.error('Error generating DOCX:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
