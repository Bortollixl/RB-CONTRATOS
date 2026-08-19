import { createAdminClient } from './lib/supabase/server'
import dotenv from 'dotenv'
import { mkdir, writeFile, readFile, rm } from 'fs/promises'
import { join } from 'path'
import { tmpdir } from 'os'
import { execFile } from 'child_process'
import { promisify } from 'util'

dotenv.config({ path: '.env.local' })

const execFileAsync = promisify(execFile)

async function main() {
  const sb = createAdminClient()
  const templateId = 'tpl_1785258729135_4ujjmkgx'
  const contractId = '379462ac-c4e6-4598-99b6-3e86741284cd'

  const [{ data: template }, { data: mappings }, { data: contract }] = await Promise.all([
    sb.from('document_templates').select('*').eq('id', templateId).single(),
    sb.from('template_field_mappings').select('*').eq('template_id', templateId),
    sb.from('v_contratos_completo').select('*').eq('id', contractId).single(),
  ])

  if (!template) throw new Error('template missing')
  console.log('template:', template.name, template.storage_path)

  const fileBuffer = await readFile(template.storage_path)
  console.log('template file size:', fileBuffer.length)

  const tempDir = join(tmpdir(), `rb-contratos-debug-${Date.now()}`)
  await mkdir(tempDir, { recursive: true })
  const originalPath = join(tempDir, 'original.docx')
  const filledPath = join(tempDir, 'filled.docx')
  await writeFile(originalPath, fileBuffer)

  console.log('mappings:', mappings.length)
  console.log('contract keys:', Object.keys(contract ?? {}))

  const docxBuffer = (await import('./lib/document-template/docx-generator')).generateDocx(
    fileBuffer,
    (contract ?? {}) as Record<string, unknown>,
    mappings.map((m: any) => ({
      templateVariable: m.template_variable,
      dataSource: m.data_source,
      fieldPath: m.field_path,
      label: m.label,
      required: m.required,
      defaultValue: m.default_value ?? undefined,
    }))
  )

  await writeFile(filledPath, docxBuffer)
  console.log('filled size:', docxBuffer.length)

  const libreofficePath = process.env.LIBREOFFICE_PATH || 'soffice'
  const args = ['--headless', '--convert-to', 'html', '--outdir', tempDir, filledPath]
  const { stderr } = await execFileAsync(libreofficePath, args, { timeout: 120000, shell: false })
  console.log('libreoffice stderr:', stderr)

  const files = await readdir(tempDir)
  const htmlFiles = files.filter((f: string) => f.endsWith('.html'))
  if (htmlFiles.length === 0) {
    console.log('no html files; files:', files)
    await rm(tempDir, { recursive: true, force: true })
    return
  }

  const htmlPath = join(tempDir, htmlFiles[0])
  const htmlBuffer = await readFile(htmlPath)
  const html = htmlBuffer.toString('utf-8')
  console.log('html prefix:', html.slice(0, 400))
  console.log('html contains [object Object]:', html.includes('[object Object]'))

  await rm(tempDir, { recursive: true, force: true })
}

main().catch(console.error)
