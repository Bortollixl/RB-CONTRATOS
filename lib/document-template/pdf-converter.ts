import { execFile, execFileSync } from 'child_process'
import { promisify } from 'util'
import { writeFile, readFile, mkdir, rm, readdir } from 'fs/promises'
import { join } from 'path'
import { tmpdir } from 'os'
import { LibreOfficeError, TemplateError } from './errors'
import { GenerateResult, PreviewResult } from './types'

const execFileAsync = promisify(execFile)

function findLibreOffice(): string {
  const explicit = process.env.LIBREOFFICE_PATH
  if (explicit && explicit.trim()) return explicit.trim()

  const candidates = [
    '/usr/bin/libreoffice',
    '/usr/local/bin/libreoffice',
    'C:\\Program Files\\LibreOffice\\program\\soffice.exe',
    'C:\\Program Files (x86)\\LibreOffice\\program\\soffice.exe',
  ]

  for (const candidate of candidates) {
    try {
      execFileSync(candidate, ['--version'], { windowsVerbatimArguments: false, stdio: 'ignore' })
      return candidate
    } catch {
      // try next
    }
  }

  return '/usr/bin/libreoffice'
}

async function safeExecFile(file: string, args: string[], options: { timeout?: number } = {}): Promise<{ stdout: string; stderr: string }> {
  return execFileAsync(file, args, { ...options, shell: false, windowsVerbatimArguments: false })
}

export async function convertDocxToPdf(
  docxBuffer: Buffer,
  outputFileName: string = 'document.pdf'
): Promise<{ buffer: Buffer; fileName: string; mimeType: string }> {
  const libreofficePath = findLibreOffice()
  const tempDir = join(tmpdir(), `rb-contratos-${Date.now()}`)

  try {
    await mkdir(tempDir, { recursive: true })

    const inputPath = join(tempDir, 'input.docx')
    await writeFile(inputPath, docxBuffer)

    const command = libreofficePath
    const args = [
      '--headless',
      '--convert-to',
      'pdf',
      '--outdir',
      tempDir,
      inputPath,
    ]

    const { stdout, stderr } = await safeExecFile(command, args, { timeout: 60000 })

    if (stderr && stderr.includes('Error')) {
      throw new LibreOfficeError(`LibreOffice stderr: ${stderr}`, { stdout, stderr })
    }

    const pdfFileName = outputFileName.replace(/\.docx?$/, '.pdf')
    const pdfPath = join(tempDir, pdfFileName)

    let pdfBuffer: Buffer
    try {
      pdfBuffer = await readFile(pdfPath)
    } catch {
      const altPath = join(tempDir, 'document.pdf')
      try {
        pdfBuffer = await readFile(altPath)
      } catch {
        throw new LibreOfficeError('PDF file not found after conversion', { stdout, stderr, tempDir })
      }
    }

    return {
      buffer: pdfBuffer,
      fileName: pdfFileName,
      mimeType: 'application/pdf',
    }
  } catch (error) {
    if (error instanceof LibreOfficeError) throw error
    if (error instanceof TemplateError) throw error

    const errorMessage = (error as Error).message
    if (errorMessage.includes('ENOENT') || errorMessage.includes('not found')) {
      throw new LibreOfficeError('LibreOffice is not installed or not found at the configured path', {
        libreofficePath,
        error: errorMessage,
      })
    }
    if (errorMessage.includes('timeout')) {
      throw new LibreOfficeError('LibreOffice conversion timed out', { error: errorMessage })
    }
    throw new LibreOfficeError(`LibreOffice conversion failed: ${errorMessage}`, error)
  } finally {
    try {
      await rm(tempDir, { recursive: true, force: true })
    } catch {
      // Ignore cleanup errors
    }
  }
}

export async function convertDocxToHtmlLibreOffice(
  docxBuffer: Buffer
): Promise<PreviewResult> {
  const libreofficePath = findLibreOffice()
  const tempDir = join(tmpdir(), `rb-contratos-html-${Date.now()}`)

  try {
    await mkdir(tempDir, { recursive: true })

    const inputPath = join(tempDir, 'input.docx')
    await writeFile(inputPath, docxBuffer)

    const args = [
      '--headless',
      '--convert-to',
      'html',
      '--outdir',
      tempDir,
      inputPath,
    ]

    const { stdout, stderr } = await safeExecFile(libreofficePath, args, { timeout: 120000 })

    if (stderr && stderr.includes('Error')) {
      throw new LibreOfficeError(`LibreOffice stderr: ${stderr}`, { stdout, stderr })
    }

    const files = await readdir(tempDir)
    const htmlFiles = files.filter((file: string) => file.endsWith('.html'))

    if (htmlFiles.length === 0) {
      if (files.length === 0) {
        throw new LibreOfficeError('HTML file not found after conversion', { stdout, stderr, tempDir })
      }
    }

    const htmlFileName = htmlFiles[0] || 'document.html'
    const htmlBuffer = await readFile(join(tempDir, htmlFileName))
    const rawHtml = htmlBuffer.toString('utf-8')
    const html = rawHtml
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')

    const fullHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  body { font-family: Arial, Helvetica, sans-serif; font-size: 11pt; line-height: 1.5; color: #000; margin: 20px; }
  h1 { font-size: 16pt; margin: 12px 0; }
  h2 { font-size: 14pt; margin: 10px 0; }
  h3 { font-size: 12pt; margin: 8px 0; }
  p { margin: 6px 0; text-align: justify; }
  table { border-collapse: collapse; margin: 8px 0; }
  th, td { border: 1px solid #ccc; padding: 4px 8px; text-align: left; }
  strong { font-weight: 700; }
  em { font-style: italic; }
  ul, ol { margin: 4px 0; padding-left: 20px; }
  li { margin: 2px 0; }
</style>
</head>
<body>${html}</body>
</html>`

    return {
      html: fullHtml,
      docxBuffer,
      fileName: 'preview.html',
    }
  } catch (error) {
    if (error instanceof LibreOfficeError) throw error
    if (error instanceof TemplateError) throw error
    throw new TemplateError(`LibreOffice HTML conversion failed: ${(error as Error).message}`, error)
  } finally {
    try {
      await rm(tempDir, { recursive: true, force: true })
    } catch {
      // Ignore cleanup errors
    }
  }
}

function cleanLibreOfficeHtml(html: string): string {
  let cleaned = html
  cleaned = cleaned.replace(/\r\n/g, '\n')
  cleaned = cleaned.replace(/[ \t]+/g, ' ')
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n')
  cleaned = cleaned.replace(/>\s+</g, '><')
  cleaned = cleaned.replace(/\s+>/g, '>')
  cleaned = cleaned.trim()
  return cleaned
}

export async function isLibreOfficeAvailable(): Promise<boolean> {
  const libreofficePath = findLibreOffice()
  try {
    await safeExecFile(libreofficePath, ['--version'], { timeout: 10000 })
    return true
  } catch {
    try {
      await safeExecFile(libreofficePath, ['--headless', '--convert-to', 'pdf', '--outdir', tmpdir(), '--help'], { timeout: 10000 })
      return true
    } catch {
      return false
    }
  }
}
