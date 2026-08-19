import { NextRequest, NextResponse } from 'next/server'
import { DocumentTemplateService } from '@/lib/document-template/DocumentTemplateService'
import { requireCanGenerateDocuments } from '@/lib/permissions/check'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireCanGenerateDocuments()
    const { id } = await params
    const body = await request.json()
    const { contractId, fieldMappings, outputFormat = 'docx' } = body as {
      contractId: string
      fieldMappings: { templateVariable: string; dataSource: string; fieldPath: string; label: string; required: boolean; defaultValue?: string }[]
      outputFormat?: 'docx' | 'pdf'
    }

    if (!contractId) {
      return NextResponse.json({ error: 'contractId é obrigatório' }, { status: 400 })
    }

    const service = new DocumentTemplateService()
    const result = await service.generateDocx({
      templateId: id,
      contractId,
      fieldMappings: fieldMappings ?? [],
      outputFormat,
    })

    return new NextResponse(result.fileBuffer as unknown as BodyInit, {
      headers: {
        'Content-Type': result.mimeType,
        'Content-Disposition': `attachment; filename="${result.fileName}"`,
      },
    })
  } catch (error) {
    console.error('Error generating document:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
