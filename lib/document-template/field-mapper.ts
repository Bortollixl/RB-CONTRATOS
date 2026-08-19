import { FieldMapping, TemplateVariable } from './types'
import { FieldMappingError, ValidationError } from './errors'

const AVAILABLE_FIELDS = [
  { dataSource: 'contrato', label: 'Contrato', fields: [
    { path: 'numero', label: 'Número do Contrato' },
    { path: 'tipo_contrato', label: 'Tipo de Contrato' },
    { path: 'numero_contrato', label: 'Número do Contrato (Documento)' },
    { path: 'status', label: 'Status' },
    { path: 'data_inicio', label: 'Data de Início' },
    { path: 'data_termino', label: 'Data de Término' },
    { path: 'periodo_meses', label: 'Período (meses)' },
    { path: 'valor_aluguel', label: 'Valor do Aluguel' },
    { path: 'dia_vencimento', label: 'Dia de Vencimento' },
    { path: 'banco', label: 'Banco' },
    { path: 'agencia', label: 'Agência' },
    { path: 'numero_conta', label: 'Conta Corrente' },
    { path: 'tipo_conta', label: 'Tipo de Conta' },
    { path: 'dias_para_vencimento', label: 'Dias para Vencimento' },
  ]},
  { dataSource: 'locador', label: 'Locador', fields: [
    { path: 'locador_nome', label: 'Nome do Locador' },
    { path: 'locador_cpf_cnpj', label: 'CPF/CNPJ do Locador' },
    { path: 'locador_endereco', label: 'Endereço do Locador' },
    { path: 'locador_numero', label: 'Número do Endereço do Locador' },
    { path: 'locador_cep', label: 'CEP do Locador' },
    { path: 'locador_municipio', label: 'Município do Locador' },
    { path: 'locador_estado', label: 'UF do Locador' },
    { path: 'locador_email', label: 'Email do Locador' },
    { path: 'locador_telefone', label: 'Telefone do Locador' },
  ]},
  { dataSource: 'locatario', label: 'Locatário', fields: [
    { path: 'empresa_nome', label: 'Razão Social do Locatário' },
    { path: 'empresa_cnpj', label: 'CNPJ do Locatário' },
    { path: 'empresa_endereco', label: 'Endereço do Locatário' },
    { path: 'empresa_numero', label: 'Número do Endereço do Locatário' },
    { path: 'empresa_cep', label: 'CEP do Locatário' },
    { path: 'empresa_municipio', label: 'Município do Locatário' },
    { path: 'empresa_estado', label: 'UF do Locatário' },
  ]},
  { dataSource: 'imovel', label: 'Imóvel', fields: [
    { path: 'imovel_endereco', label: 'Endereço do Imóvel' },
    { path: 'imovel_numero', label: 'Número do Imóvel' },
    { path: 'imovel_municipio', label: 'Município do Imóvel' },
    { path: 'imovel_estado', label: 'Estado do Imóvel' },
    { path: 'imovel_cep', label: 'CEP do Imóvel' },
  ]},
  { dataSource: 'fazenda', label: 'Fazenda', fields: [
    { path: 'fazenda_nome', label: 'Nome da Fazenda' },
    { path: 'centro_custo', label: 'Centro de Custo' },
    { path: 'filial', label: 'Filial' },
  ]},
  { dataSource: 'assinatura', label: 'Assinatura', fields: [
    { path: 'imovel_municipio', label: 'Cidade da Assinatura' },
    { path: 'data_inicio', label: 'Data da Assinatura' },
  ]},
  { dataSource: 'testemunhas', label: 'Testemunhas', fields: [
    { path: 'testemunha1_nome', label: 'Nome Testemunha 1' },
    { path: 'testemunha1_cpf', label: 'CPF Testemunha 1' },
    { path: 'testemunha2_nome', label: 'Nome Testemunha 2' },
    { path: 'testemunha2_cpf', label: 'CPF Testemunha 2' },
  ]},
]

export function getAvailableFields(): typeof AVAILABLE_FIELDS {
  return AVAILABLE_FIELDS
}

export function validateFieldMappings(mappings: FieldMapping[]): FieldMapping[] {
  const errors: string[] = []
  const seen = new Set<string>()

  for (const mapping of mappings) {
    if (!mapping.templateVariable) {
      errors.push('templateVariable is required')
    }
    if (!mapping.dataSource) {
      errors.push(`dataSource is required for variable "${mapping.templateVariable}"`)
    }
    if (!mapping.fieldPath) {
      errors.push(`fieldPath is required for variable "${mapping.templateVariable}"`)
    }
    if (seen.has(mapping.templateVariable)) {
      errors.push(`Duplicate mapping for variable "${mapping.templateVariable}"`)
    }
    seen.add(mapping.templateVariable)
  }

  if (errors.length > 0) {
    throw new FieldMappingError(errors.join('; '), { errors })
  }

  return mappings
}

export function autoMapVariables(
  variables: TemplateVariable[],
  availableFields: ReturnType<typeof getAvailableFields>
): FieldMapping[] {
  const mappings: FieldMapping[] = []

  for (const variable of variables) {
    const varName = variable.name.toLowerCase().replace(/[^a-z0-9_]/g, '_')

    for (const source of availableFields) {
      for (const field of source.fields) {
        const fieldKey = field.path.toLowerCase().replace(/[^a-z0-9_]/g, '_')
        const fieldLabel = field.label.toLowerCase().replace(/[^a-z0-9_]/g, '_')

        if (
          varName === fieldKey ||
          varName === fieldLabel ||
          varName.includes(fieldKey.replace(/_/g, '')) ||
          fieldKey.includes(varName.replace(/_/g, ''))
        ) {
          mappings.push({
            templateVariable: variable.name,
            dataSource: source.dataSource,
            fieldPath: field.path,
            label: field.label,
            required: false,
          })
          break
        }
      }
      if (mappings.some((m) => m.templateVariable === variable.name)) break
    }
  }

  return mappings
}