import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import { DocumentTemplateService } from '../lib/document-template/DocumentTemplateService'
import { writeFileSync } from 'fs'

dotenv.config({ path: '.env.local' })

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

const TEMPLATE_ID = 'tpl_1785352072823_kyatt2g0'

async function main() {
  const adminSb = createClient(URL, SERVICE_KEY)

  const { data: contracts, error: contractsError } = await adminSb
    .from('v_contratos_completo')
    .select('id, numero, locador_nome, empresa_nome, imovel_municipio')
    .limit(1)

  if (contractsError || !contracts || contracts.length === 0) {
    console.error('No contracts found:', contractsError?.message)
    process.exit(1)
  }

  const CONTRACT_ID = contracts[0].id
  console.log('Using contract:', CONTRACT_ID, contracts[0].numero)

  const service = new DocumentTemplateService({}, adminSb)

  console.log('Fetching preview filled HTML...')
  const result = await service.previewFilledHtml(TEMPLATE_ID, CONTRACT_ID)

  console.log('Preview HTML length:', result.html.length)
  console.log('Preview HTML preview:', result.html.substring(0, 500))

  writeFileSync('test-preview.html', result.html)
  console.log('Preview saved to test-preview.html')
}

main().catch(err => {
  console.error('Error:', err)
  process.exit(1)
})
