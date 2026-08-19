import { NextRequest, NextResponse } from 'next/server'
import { documentoService } from '@/lib/documentos/DocumentoService'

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

    const url = await documentoService.getSignedUrl(path, 120)
    const fileName = `${(doc.numero ?? doc.tipo_documento).replace(/\s+/g, '-')}.${tipo}`
    return NextResponse.json({ url, fileName, tipo })
  } catch (error) {
    console.error('Error fetching document file:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
