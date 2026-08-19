import { createAdminClient } from '@/lib/supabase/server'
import { StorageError } from '@/lib/document-template/errors'

const BUCKET = 'documentos'

export async function ensureBucket(): Promise<void> {
  const sb = await createAdminClient()
  try {
    const { data, error } = await sb.storage.getBucket(BUCKET)
    if (!error && data) return
  } catch {
    // bucket lookup failed; try create below
  }

  try {
    const { error } = await sb.storage.createBucket(BUCKET, {
      public: false,
      allowedMimeTypes: [
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/pdf',
      ],
      fileSizeLimit: 100 * 1024 * 1024,
    })
    if (error) {
      const msg = String(error.message ?? '').toLowerCase()
      const isConflict = msg.includes('already exists')
      const isSizeError = msg.includes('exceeded') || msg.includes('maximum allowed size') || (error as any)?.statusCode === '413'
      if (isConflict) return
      if (isSizeError) {
        throw new StorageError(`Storage bucket '${BUCKET}' creation failed: ${error.message}`, error)
      }
      throw new StorageError(`Storage bucket '${BUCKET}' not found and auto-create failed: ${error.message}. Create it manually in Supabase Storage.`, error)
    }
  } catch (err) {
    if (err instanceof StorageError) throw err
    throw new StorageError(`Storage bucket '${BUCKET}' not found and auto-create failed. Create it manually in Supabase Storage.`, err as any)
  }
}

export async function uploadDocumentoFile(
  buffer: Buffer,
  path: string,
  mimeType: string
): Promise<string> {
  const sb = await createAdminClient()
  console.log('[uploadDocumentoFile] start', { path, size: buffer.length, mimeType })
  const { data, error } = await sb.storage.from(BUCKET).upload(path, buffer, {
    contentType: mimeType,
    upsert: true,
  })
  if (error) {
    console.log('[uploadDocumentoFile] error', error)
    const msg = String(error.message ?? '').toLowerCase()
    const isBucketMissing = msg.includes('bucket not found') || (error as any)?.statusCode === '404'
    if (isBucketMissing) {
      await ensureBucket()
      const retry = await sb.storage.from(BUCKET).upload(path, buffer, {
        contentType: mimeType,
        upsert: true,
      })
      if (retry.error) {
        console.log('[uploadDocumentoFile] retry error', retry.error)
        const retryMsg = String(retry.error.message ?? '').toLowerCase()
        const retryMissing = retryMsg.includes('bucket not found') || (retry.error as any)?.statusCode === '404'
        if (retryMissing) {
          throw new StorageError(`Storage bucket '${BUCKET}' not found. Create it in Supabase Storage.`, retry.error)
        }
        throw new StorageError(`Upload documento failed: ${retry.error.message}`, retry.error)
      }
      console.log('[uploadDocumentoFile] retry ok', retry.data.path)
      return retry.data.path
    }
    throw new StorageError(`Upload documento failed: ${error.message}`, error)
  }
  console.log('[uploadDocumentoFile] ok', data.path)
  return data.path
}

export async function downloadDocumentoFile(path: string): Promise<Buffer> {
  const sb = await createAdminClient()
  const { data, error } = await sb.storage.from(BUCKET).download(path)
  if (error) throw new StorageError(`Download documento failed: ${error.message}`, error)
  return Buffer.from(await data.arrayBuffer())
}

export async function getDocumentoSignedUrl(path: string, expiresInSec = 3600): Promise<string> {
  const sb = await createAdminClient()
  const { data, error } = await sb.storage.from(BUCKET).createSignedUrl(path, expiresInSec)
  if (error) throw new StorageError(`Signed URL failed: ${error.message}`, error)
  return data.signedUrl
}
