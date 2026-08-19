import { NextRequest, NextResponse } from 'next/server'
import { DocumentTemplateService } from '@/lib/document-template/DocumentTemplateService'
import { requireCanGenerateDocuments } from '@/lib/permissions/check'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireCanGenerateDocuments()
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const contractId = searchParams.get('contractId') || undefined

    const service = new DocumentTemplateService()
    const result = await service.previewFilledHtml(id, contractId)
    return NextResponse.json({ html: result.html })
  } catch (error) {
    console.error('Error generating filled preview:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
