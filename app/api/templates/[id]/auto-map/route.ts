import { NextRequest, NextResponse } from 'next/server'
import { DocumentTemplateService } from '@/lib/document-template/DocumentTemplateService'
import { requireCanGenerateDocuments } from '@/lib/permissions/check'
import type { TemplateVariable } from '@/lib/document-template/types'

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireCanGenerateDocuments()
    const { id } = await params
    const service = new DocumentTemplateService()
    const extraction = await service.extractVariables(id)
    const mappings = await service.autoMapVariables(id, extraction.variables)
    return NextResponse.json({ mappings })
  } catch (error) {
    console.error('Error auto-mapping variables:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
