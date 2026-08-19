import mammoth from 'mammoth'
import { PreviewResult } from './types'
import { RenderError } from './errors'

export async function convertDocxToHtml(buffer: Buffer): Promise<PreviewResult> {
  try {
    const result = await mammoth.convertToHtml({ buffer })

    const normalized = result.value
      .replace(/\r\n/g, '\n')
      .replace(/\t/g, ' ')
      .replace(/\n{3,}/g, '\n\n')

    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  body { font-family: Arial, Helvetica, sans-serif; font-size: 9.5pt; line-height: 1.3; color: #000; margin: 16px; }
  h1 { font-size: 11pt; margin: 7px 0; }
  h2 { font-size: 10.5pt; margin: 6px 0; }
  h3 { font-size: 10pt; margin: 5px 0; }
  p { margin: 4px 0; text-align: justify; }
  table { border-collapse: collapse; margin: 6px 0; }
  th, td { border: 1px solid #ccc; padding: 3px 6px; text-align: left; }
  strong { font-weight: 700; }
  em { font-style: italic; }
  ul, ol { margin: 3px 0; padding-left: 16px; }
  li { margin: 1px 0; }
</style>
</head>
<body>${normalized}</body>
</html>`

    return {
      html,
      docxBuffer: buffer,
      fileName: 'preview.html',
    }
  } catch (error) {
    throw new RenderError(`Failed to convert DOCX to HTML: ${(error as Error).message}`, error)
  }
}