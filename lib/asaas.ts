const SANDBOX_URL = 'https://sandbox.asaas.com/api/v3'
const PROD_URL = 'https://www.asaas.com/api/v3'

export const ASAAS_BASE_URL = process.env.ASAAS_SANDBOX === 'true' ? SANDBOX_URL : PROD_URL

function getApiKey(): string {
  const key = process.env.ASAAS_API_KEY
  if (key === 'sua_api_key_aqui') {
    throw new Error('ASAAS_API_KEY no configurada. Defina a variável de ambiente no .env.local')
  }
  return key ?? ''
}

type AsaasResponse = { ok: boolean; status: number; data: any; error?: string }

async function request(method: string, path: string, body?: any): Promise<AsaasResponse> {
  const res = await fetch(`${ASAAS_BASE_URL}${path}`, {
    method,
    headers: {
      access_token: getApiKey(),
      'Content-Type': 'application/json',
      'User-Agent': 'rb-contratos/1.0',
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    return { ok: false, status: res.status, data, error: data?.errors?.[0]?.description ?? data?.message ?? `Erro Asaas ${res.status}` }
  }
  return { ok: true, status: res.status, data }
}

// Valida CPF (11 dígitos) ou CNPJ (14 dígitos) via dígitos verificadores
export function validarCpfCnpj(valor: string): boolean {
  const doc = (valor || '').replace(/\D/g, '')
  if (doc.length !== 11 && doc.length !== 14) return false
  if (/^(\d)\1+$/.test(doc)) return false

  if (doc.length === 11) {
    const calc = (len: number) => {
      let sum = 0
      for (let i = 0; i < len; i++) sum += Number(doc[i]) * (len + 1 - i)
      const rest = (sum * 10) % 11
      return rest === 10 ? 0 : rest
    }
    return calc(9) === Number(doc[9]) && calc(10) === Number(doc[10])
  }

  const calc = (len: number, pos: number) => {
    let sum = 0
    let factor = pos - 7
    for (let i = 0; i < len; i++) {
      sum += Number(doc[i]) * factor
      factor = factor === 2 ? 9 : factor - 1
    }
    const rest = (sum * 10) % 11
    return rest === 10 ? 0 : rest
  }
  return calc(12, 1) === Number(doc[12]) && calc(13, 2) === Number(doc[13])
}

// Cria (ou localiza) um cliente no Asaas com base no CPF/CNPJ do locador
export async function upsertAsaasCustomer(locador: {
  nome: string
  cpfCnpj: string
  email?: string | null
  telefone?: string | null
}) {
  const cpfCnpj = (locador.cpfCnpj || '').replace(/\D/g, '')
  if (!validarCpfCnpj(cpfCnpj)) {
    return { id: null, error: `CPF/CNPJ do locador inválido (${locador.cpfCnpj}). Corrija o cadastro antes de gerar a cobrança.`, raw: null }
  }
  const resp = await request('POST', '/customers', {
    name: locador.nome,
    cpfCnpj,
    email: locador.email || undefined,
    mobilePhone: locador.telefone?.replace(/\D/g, '') || undefined,
    externalReference: cpfCnpj,
  })
  if (resp.ok) return { id: resp.data.id, raw: resp.data }
  // Se j existe (j tratado por externalReference), tenta buscar
  if (resp.status === 409 || resp.data?.errors?.some((e: any) => /j existe|already exists/i.test(e.description ?? ''))) {
    const found = await request('GET', `/customers?cpfCnpj=${cpfCnpj}`)
    if (found.ok && found.data?.data?.[0]) return { id: found.data.data[0].id, raw: found.data.data[0] }
  }
  return { id: null, error: `Falha ao criar cliente no Asaas: ${resp.error ?? JSON.stringify(resp.data)}`, raw: resp.data }
}

// Cria uma cobrança avulsa (boleto / PIX) para o locador
export async function createAsaasPayment(input: {
  customerId: string
  valor: number
  vencimento: string // YYYY-MM-DD
  descricao: string
  contratoId?: string
  numeroContrato?: string
}) {
  const billingTypes = ['BOLETO', 'PIX']
  const payments: any[] = []
  const errors: string[] = []
  for (const billingType of billingTypes) {
    const resp = await request('POST', '/payments', {
      customer: input.customerId,
      billingType,
      value: input.valor,
      dueDate: input.vencimento,
      description: input.descricao,
      externalReference: input.contratoId ?? undefined,
      postalService: false,
    })
    if (resp.ok) {
      payments.push({
        billingType,
        id: resp.data.id,
        invoiceUrl: resp.data.invoiceUrl,
        bankSlipUrl: resp.data.bankSlipUrl,
        pixQrCode: resp.data.pixQrCode?.payload ?? null,
      })
    } else {
      errors.push(`${billingType}: ${resp.error ?? JSON.stringify(resp.data)}`)
    }
  }
  return { payments, error: payments.length === 0 ? `Falha ao gerar cobrana no Asaas (${errors.join(' | ')})` : null }
}
