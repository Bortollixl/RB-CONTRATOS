// @ts-ignore
const PizZip = require('pizzip')
// @ts-ignore
const Docxtemplater = require('docxtemplater')
import { FieldMapping } from './types'
import { RenderError, ValidationError } from './errors'

export function generateDocx(
  templateBuffer: Buffer,
  data: Record<string, unknown>,
  fieldMappings: FieldMapping[]
): Buffer {
  try {
    const zip = new PizZip(templateBuffer)

    const mappedData: Record<string, unknown> = {}
    if (fieldMappings.length > 0) {
      for (const mapping of fieldMappings) {
        const value = resolveFieldValue(data, mapping.fieldPath)
        mappedData[mapping.templateVariable] = value ?? mapping.defaultValue ?? ''
      }
    } else {
      Object.assign(mappedData, data)
    }

    console.log('[docx-generator] fieldMappings=', fieldMappings)
    console.log('[docx-generator] mappedData=', mappedData)

    const taggedObjects: string[] = []
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
      delimiters: { start: '{{', end: '}}' },
      parser: (tag: string) => {
        if (mappedData.hasOwnProperty(tag)) {
          const value = mappedData[tag]
          if (value === null || value === undefined) {
            return { get: () => '' }
          }
          if (typeof value === 'object') {
            taggedObjects.push(tag)
            return { get: () => JSON.stringify(value) }
          }
          return { get: () => String(value) }
        }
        return { get: () => '' }
      },
    })

    doc.render()

    if (taggedObjects.length) {
      console.warn('[docx-generator] obj-tags:', taggedObjects, 'values:', taggedObjects.map((t) => mappedData[t]))
    }

    return doc.getZip().generate({
      type: 'nodebuffer',
      compression: 'DEFLATE',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    }) as Buffer
  } catch (error) {
    if (error instanceof RenderError) throw error
    if (error instanceof ValidationError) throw error
    throw new RenderError(`Failed to generate DOCX: ${(error as Error).message}`, error)
  }
}

function resolveFieldValue(data: Record<string, unknown>, fieldPath: string): unknown {
  const parts = fieldPath.split('.')
  let current: unknown = data
  for (const part of parts) {
    if (current === null || current === undefined) return undefined
    if (typeof current !== 'object') return undefined
    current = (current as Record<string, unknown>)[part]
  }
  return current
}