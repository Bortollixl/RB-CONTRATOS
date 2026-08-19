import { NextRequest, NextResponse } from 'next/server'
import { documentoService } from '@/lib/documentos/DocumentoService'
import { convertDocxToHtml } from '@/lib/document-template/html-preview'
import { downloadDocumentoFile } from '@/lib/documentos/documento-storage'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const tipo = (searchParams.get('tipo') ?? 'pdf') as 'docx' | 'pdf'

    const doc = await documentoService.buscarDocumento(id)
    const path = tipo === 'docx' ? doc.arquivo_docx : doc.arquivo_pdf

    if (!path) {
      return NextResponse.json({ error: `Arquivo ${tipo.toUpperCase()} não disponível` }, { status: 404 })
    }

    if (tipo === 'pdf') {
      const url = await documentoService.getSignedUrl(path, 120)
      const fileName = `${(doc.numero ?? doc.tipo_documento).replace(/\s+/g, '-')}.pdf`
      return NextResponse.json({ url: `${url}?dl=0`, fileName, tipo })
    }

    const buffer = await downloadDocumentoFile(path)
    const preview = await convertDocxToHtml(buffer)
    return NextResponse.json({ html: preview.html, tipo: 'docx' })
  } catch (error) {
    console.error('Error generating inline preview:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
