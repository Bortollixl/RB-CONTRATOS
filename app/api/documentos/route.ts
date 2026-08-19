import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { documentoService } from '@/lib/documentos/DocumentoService'
import type { DocumentoPayload } from '@/lib/documentos/types'

async function getUserId(): Promise<string | null> {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  return user?.id ?? null
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const contratoId = searchParams.get('contratoId')

    if (!contratoId) {
      return NextResponse.json({ error: 'contratoId é obrigatório' }, { status: 400 })
    }

    const documentos = await documentoService.listarDocumentos(contratoId)
    return NextResponse.json({ documentos })
  } catch (error) {
    console.error('Error listing documents:', error)
    return NextResponse.json({ error: 'Failed to list documents' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { contrato_id, ...rest } = body as { contrato_id?: string } & DocumentoPayload
    if (!contrato_id) {
      return NextResponse.json({ error: 'contrato_id é obrigatório' }, { status: 400 })
    }

    const usuarioId = await getUserId()
    const payload: DocumentoPayload = {
      tipo_documento: rest.tipo_documento,
      titulo: rest.titulo,
      numero: rest.numero ?? null,
      data_emissao: rest.data_emissao ?? null,
      data_assinatura: rest.data_assinatura ?? null,
      template_id: rest.template_id ?? null,
      observacoes: rest.observacoes ?? null,
      metadata: rest.metadata ?? null,
    }

    const doc = await documentoService.criarDocumento(contrato_id, payload, usuarioId)
    return NextResponse.json({ documento: doc }, { status: 201 })
  } catch (error) {
    console.error('Error creating document:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
