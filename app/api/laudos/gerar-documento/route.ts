import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { documentoService } from '@/lib/documentos/DocumentoService'

async function getUserId(): Promise<string | null> {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  return user?.id ?? null
}

export async function POST(request: NextRequest) {
  try {
    const { laudoId, contratoId } = await request.json()

    if (!laudoId || !contratoId) {
      return NextResponse.json({ error: 'laudoId e contratoId são obrigatórios' }, { status: 400 })
    }

    const usuarioId = await getUserId()
    if (!usuarioId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const sb = await createClient()

    const { data: laudo, error: laudoError } = await sb
      .from('laudos_vistoria')
      .select('nome_documento')
      .eq('id', laudoId)
      .single()

    if (laudoError || !laudo) {
      return NextResponse.json({ error: 'Laudo não encontrado' }, { status: 404 })
    }

    const existentes = await documentoService.listarDocumentos(contratoId)
    const existente = existentes.find((d) => d.tipo_documento === 'LAUDO_ENTRADA' && d.contrato_id === contratoId)

    if (existente) {
      return NextResponse.json({ documentoId: existente.id, existente: true })
    }

    const titulo = (laudo as any).nome_documento || 'Laudo de Vistoria'
    const documento = await documentoService.criarDocumento(contratoId, {
      tipo_documento: 'LAUDO_ENTRADA',
      titulo,
      data_emissao: new Date().toISOString().split('T')[0],
      observacoes: 'Documento gerado automaticamente a partir do Laudo de Vistoria.',
    }, usuarioId)

    return NextResponse.json({ documentoId: documento.id, existente: false })
  } catch (error) {
    console.error('Erro ao gerar documento do laudo:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
