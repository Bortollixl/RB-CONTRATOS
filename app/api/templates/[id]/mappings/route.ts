import { NextRequest, NextResponse } from 'next/server'
import { DocumentTemplateService } from '@/lib/document-template/DocumentTemplateService'
import { requireCanGenerateDocuments } from '@/lib/permissions/check'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireCanGenerateDocuments()
    const { id } = await params
    const service = new DocumentTemplateService()
    const mappings = await service.getFieldMappings(id)
    return NextResponse.json({ mappings })
  } catch (error) {
    console.error('Error fetching mappings:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireCanGenerateDocuments()
    const { id } = await params
    const body = await request.json()
    const { mappings } = body as { mappings: { templateVariable: string; dataSource: string; fieldPath: string; label: string; required: boolean; defaultValue?: string }[] }

    const service = new DocumentTemplateService()
    const records = await service.saveFieldMapping(id, mappings)
    return NextResponse.json({ mappings: records })
  } catch (error) {
    console.error('Error saving mappings:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
