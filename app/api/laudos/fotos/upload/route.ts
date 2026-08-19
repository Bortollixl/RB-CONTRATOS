import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const revalidate = 0

const BUCKET = 'laudos'

function sanitizeFileName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9._-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'arquivo'
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const laudoId = formData.get('laudoId') as string | null
    const itemKey = (formData.get('itemKey') as string | null)?.trim() || null

    if (!file) {
      return NextResponse.json({ error: 'Arquivo não enviado.' }, { status: 400 })
    }
    if (!laudoId) {
      return NextResponse.json({ error: 'laudoId é obrigatório.' }, { status: 400 })
    }

    const sb = createAdminClient()

    const { data: bucketExists } = await sb.storage.getBucket(BUCKET)
    if (!bucketExists) {
      const { error: createError } = await sb.storage.createBucket(BUCKET, {
        public: true,
      })
      if (createError && !createError.message.includes('already exists')) {
        throw createError
      }
    }

    const sanitized = sanitizeFileName(file.name)
    const ext = file.type ? `.${file.type.split('/')[1]}` : ''
    const fileName = `${Date.now()}-${sanitized}${ext}`
    const filePath = itemKey ? `${laudoId}/itens/${itemKey}/${fileName}` : `${laudoId}/${fileName}`

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    const { data, error } = await sb.storage
      .from(BUCKET)
      .upload(filePath, buffer, {
        contentType: file.type || undefined,
        upsert: false,
      })

    if (error) {
      throw error
    }

    const { data: urlData } = sb.storage.from(BUCKET).getPublicUrl(data.path)

    return NextResponse.json({ url: urlData.publicUrl, path: data.path })
  } catch (error) {
    console.error('Erro no upload de foto do laudo:', error)
    return NextResponse.json(
      { error: 'Erro ao fazer upload da foto.' },
      { status: 500 }
    )
  }
}
