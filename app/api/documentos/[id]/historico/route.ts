import { NextRequest, NextResponse } from 'next/server'
import { documentoService } from '@/lib/documentos/DocumentoService'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const historico = await documentoService.listarHistorico(id)
    return NextResponse.json({ historico })
  } catch (error) {
    console.error('Error fetching document history:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
