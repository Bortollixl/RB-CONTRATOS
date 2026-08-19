import { NextRequest, NextResponse } from 'next/server'
import { DocumentTemplateService } from '@/lib/document-template/DocumentTemplateService'
import { requireCanGenerateDocuments, requirePermission } from '@/lib/permissions/check'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireCanGenerateDocuments()
    const { id } = await params
    const service = new DocumentTemplateService()
    const template = await service.listTemplates(1, 1)
    const found = template.templates.find(t => t.id === id)
    if (!found) {
      return NextResponse.json({ error: 'Template não encontrado' }, { status: 404 })
    }
    return NextResponse.json({ template: found })
  } catch (error) {
    console.error('Error fetching template:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireCanGenerateDocuments()
    const { id } = await params
    const body = await request.json()

    const service = new DocumentTemplateService()
    const current = await service.listTemplates(1, 100)
    const template = current.templates.find(t => t.id === id)
    if (!template) {
      return NextResponse.json({ error: 'Template não encontrado' }, { status: 404 })
    }

    const updates: Record<string, unknown> = {}
    if (body.name !== undefined) updates.name = body.name
    if (body.is_active !== undefined) updates.is_active = body.is_active
    if (body.tipo_documento !== undefined) updates.tipo_documento = body.tipo_documento

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'Nenhum campo para atualizar' }, { status: 400 })
    }

    const { createClient } = await import('@/lib/supabase/server')
    const sb = await createClient()
    const { data, error } = await sb
      .from('document_templates')
      .update(updates as unknown as never)
      .eq('id', id)
      .select()
      .single()

    if (error) throw new Error(error.message)
    return NextResponse.json({ template: data })
  } catch (error) {
    console.error('Error updating template:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission('template:manage')
    const { id } = await params
    const service = new DocumentTemplateService()
    await service.deleteTemplate(id)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting template:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
