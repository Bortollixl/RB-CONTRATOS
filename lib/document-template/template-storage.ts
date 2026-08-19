import { createClient, createAdminClient } from '@/lib/supabase/server'
import { TemplateRecord, MappingRecord, FieldMapping } from './types'
import { StorageError } from './errors'

export async function uploadTemplateFile(
  file: Buffer,
  fileName: string,
  mimeType: string,
  userId: string
): Promise<{ path: string; url: string }> {
  try {
    const sb = await createAdminClient()
    const bucket = 'templates'

    const { data: bucketExists } = await sb.storage.getBucket(bucket)
    if (!bucketExists) {
      const { error: createError } = await sb.storage.createBucket(bucket, {
        public: false,
        allowedMimeTypes: [
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'application/octet-stream',
        ],
        fileSizeLimit: 50 * 1024 * 1024,
      })
      if (createError && !createError.message.includes('already exists')) {
        throw new StorageError(`Failed to create bucket: ${createError.message}`, createError)
      }
    }

    const sanitizedFileName = fileName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9._-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')

    const filePath = `${userId}/${Date.now()}-${sanitizedFileName}`
    const { data, error } = await sb.storage
      .from(bucket)
      .upload(filePath, file, {
        contentType: mimeType,
        upsert: false,
      })

    if (error) throw new StorageError(`Upload failed: ${error.message}`, error)

    const { data: urlData } = sb.storage.from(bucket).getPublicUrl(filePath)

    return { path: filePath, url: urlData.publicUrl }
  } catch (error) {
    if (error instanceof StorageError) throw error
    throw new StorageError(`Unexpected storage error: ${(error as Error).message}`, error)
  }
}

export async function downloadTemplateFile(filePath: string): Promise<Buffer> {
  try {
    const sb = await createAdminClient()
    const { data, error } = await sb.storage.from('templates').download(filePath)
    if (error) throw new StorageError(`Download failed: ${error.message}`, error)
    return Buffer.from(await data.arrayBuffer())
  } catch (error) {
    if (error instanceof StorageError) throw error
    throw new StorageError(`Unexpected storage error: ${(error as Error).message}`, error)
  }
}

export async function deleteTemplateFile(filePath: string): Promise<void> {
  try {
    const sb = await createAdminClient()
    const { error } = await sb.storage.from('templates').remove([filePath])
    if (error) throw new StorageError(`Delete failed: ${error.message}`, error)
  } catch (error) {
    if (error instanceof StorageError) throw error
    throw new StorageError(`Unexpected storage error: ${(error as Error).message}`, error)
  }
}

export async function saveTemplateRecord(record: TemplateRecord): Promise<TemplateRecord> {
  try {
    const sb = await createClient()
    const { data, error } = await sb.from('document_templates').upsert(record).select().single()
    if (error) throw new StorageError(`Failed to save template record: ${error.message}`, error)
    return data as TemplateRecord
  } catch (error) {
    if (error instanceof StorageError) throw error
    throw new StorageError(`Unexpected error saving template: ${(error as Error).message}`, error)
  }
}

export async function getTemplateRecord(id: string): Promise<TemplateRecord | null> {
  try {
    const sb = await createClient()
    const { data, error } = await sb.from('document_templates').select('*').eq('id', id).single()
    if (error) return null
    return data as TemplateRecord
  } catch {
    return null
  }
}

export async function listTemplateRecords(page: number = 1, pageSize: number = 20): Promise<{ templates: TemplateRecord[]; total: number }> {
  try {
    const sb = await createClient()
    const from = (page - 1) * pageSize
    const { data, error, count } = await sb.from('document_templates').select('*', { count: 'exact' }).order('created_at', { ascending: false }).range(from, from + pageSize - 1)
    if (error) throw new StorageError(`Failed to list templates: ${error.message}`, error)
    return { templates: (data ?? []) as TemplateRecord[], total: count ?? 0 }
  } catch (error) {
    if (error instanceof StorageError) throw error
    throw new StorageError(`Unexpected error listing templates: ${(error as Error).message}`, error)
  }
}

export async function saveFieldMappings(templateId: string, mappings: FieldMapping[]): Promise<MappingRecord[]> {
  try {
    const sb = await createClient()
    const records = mappings.map((m) => ({
      template_id: templateId,
      template_variable: m.templateVariable,
      data_source: m.dataSource,
      field_path: m.fieldPath,
      label: m.label,
      required: m.required,
      default_value: m.defaultValue ?? null,
    }))
    const { data, error } = await sb.from('template_field_mappings').upsert(records).select()
    if (error) throw new StorageError(`Failed to save mappings: ${error.message}`, error)
    return (data ?? []) as MappingRecord[]
  } catch (error) {
    if (error instanceof StorageError) throw error
    throw new StorageError(`Unexpected error saving mappings: ${(error as Error).message}`, error)
  }
}

export async function getFieldMappings(templateId: string): Promise<MappingRecord[]> {
  try {
    const sb = await createClient()
    const { data, error } = await sb.from('template_field_mappings').select('*').eq('template_id', templateId).order('created_at', { ascending: true })
    if (error) throw new StorageError(`Failed to get mappings: ${error.message}`, error)
    return (data ?? []) as MappingRecord[]
  } catch (error) {
    if (error instanceof StorageError) throw error
    throw new StorageError(`Unexpected error getting mappings: ${(error as Error).message}`, error)
  }
}

export async function deleteFieldMappings(templateId: string): Promise<void> {
  try {
    const sb = await createClient()
    const { error } = await sb.from('template_field_mappings').delete().eq('template_id', templateId)
    if (error) throw new StorageError(`Failed to delete mappings: ${error.message}`, error)
  } catch (error) {
    if (error instanceof StorageError) throw error
    throw new StorageError(`Unexpected error deleting mappings: ${(error as Error).message}`, error)
  }
}