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
    const result = await service.previewHtml(id)
    return NextResponse.json({ html: result.html })
  } catch (error) {
    console.error('Error generating preview:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
