import { TemplateVariable, VariableExtractionResult } from './types'
import { VariableExtractionError, DuplicateVariableError } from './errors'

function extractFromText(text: string): string[] {
  const regex = /\{\{([^{}]+)\}\}/g
  const variables: string[] = []
  let match
  while ((match = regex.exec(text)) !== null) {
    variables.push(match[1].trim())
  }
  return variables
}

function extractFromXml(xmlContent: string): string[] {
  const variables: string[] = []
  const regex = /\{\{([^{}]+)\}\}/g
  let match
  while ((match = regex.exec(xmlContent)) !== null) {
    variables.push(match[1].trim())
  }
  return variables
}

export function extractVariables(buffer: Buffer): VariableExtractionResult {
  try {
    const variables = new Map<string, number>()
    const duplicates: string[] = []

    const zipData = buffer.toString('binary')
    const wordXmlMatch = zipData.match(/word\/document\.xml/)
    if (!wordXmlMatch) {
      throw new VariableExtractionError('No word/document.xml found in DOCX archive')
    }

    const textBlocks = extractTextBlocksFromZip(buffer)
    for (const block of textBlocks) {
      const found = extractFromXml(block)
      for (const v of found) {
        const count = variables.get(v) ?? 0
        if (count > 0) {
          if (!duplicates.includes(v)) duplicates.push(v)
        }
        variables.set(v, count + 1)
      }
    }

    const uniqueVars = Array.from(variables.keys())
    const invalid = uniqueVars.filter((v) => v.length === 0)

    return {
      variables: uniqueVars.map((name) => ({
        name,
        type: 'simple' as const,
        path: [name],
      })),
      duplicates,
      invalid,
    }
  } catch (error) {
    if (error instanceof VariableExtractionError) throw error
    if (error instanceof DuplicateVariableError) throw error
    throw new VariableExtractionError(`Failed to extract variables: ${(error as Error).message}`, error)
  }
}

function extractTextBlocksFromZip(buffer: Buffer): string[] {
  const blocks: string[] = []
  const data = buffer.toString('binary')

  const wordDocMatch = data.match(/word\/document\.xml/)
  if (wordDocMatch) {
    const start = data.indexOf('<w:body>')
    const end = data.indexOf('</w:body>')
    if (start !== -1 && end !== -1) {
      blocks.push(data.substring(start, end + 8))
    }
  }

  const headerMatch = data.match(/word\/header\d*\.xml/)
  if (headerMatch) {
    const hStart = data.indexOf('<w:body>')
    const hEnd = data.indexOf('</w:body>')
    if (hStart !== -1 && hEnd !== -1) {
      blocks.push(data.substring(hStart, hEnd + 8))
    }
  }

  const footerMatch = data.match(/word\/footer\d*\.xml/)
  if (footerMatch) {
    const fStart = data.indexOf('<w:body>')
    const fEnd = data.indexOf('</w:body>')
    if (fStart !== -1 && fEnd !== -1) {
      blocks.push(data.substring(fStart, fEnd + 8))
    }
  }

  return blocks
}