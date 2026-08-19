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
    const result = await service.convertPdf(id)
    return new NextResponse(result.fileBuffer as unknown as BodyInit, {
      headers: {
        'Content-Type': result.mimeType,
        'Content-Disposition': `attachment; filename="${result.fileName}"`,
      },
    })
  } catch (error) {
    console.error('Error converting to PDF:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
