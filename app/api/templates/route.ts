import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { DocumentTemplateService } from '@/lib/document-template/DocumentTemplateService'
import { requireCanGenerateDocuments } from '@/lib/permissions/check'

export async function GET(request: NextRequest) {
  try {
    await requireCanGenerateDocuments()
    const { searchParams } = new URL(request.url)
    const page = Number(searchParams.get('page') || '1')
    const pageSize = Number(searchParams.get('pageSize') || '20')

    const service = new DocumentTemplateService()
    const result = await service.listTemplates(page, pageSize)
    return NextResponse.json(result)
  } catch (error) {
    console.error('Error listing templates:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireCanGenerateDocuments()
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const name = formData.get('name') as string | null

    if (!file) {
      return NextResponse.json({ error: 'Arquivo é obrigatório' }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const sb = await createClient()
    const { data: { user } } = await sb.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const service = new DocumentTemplateService()
    const record = await service.uploadTemplate(buffer, file.name, file.type || 'application/octet-stream', user.id, name || undefined)
    return NextResponse.json({ template: record }, { status: 201 })
  } catch (error) {
    console.error('Error uploading template:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
