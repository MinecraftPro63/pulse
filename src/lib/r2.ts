import { S3Client, PutObjectCommand, ListObjectsV2Command, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3'

/**
 * Cloudflare R2 client (S3-compatible).
 *
 * Bucket structure:
 *   pulse/
 *     chats/
 *       files/    — files attached to chat messages (code, PDFs, docs)
 *       images/   — images attached to chat messages
 *     generated/
 *       websites/ — website generation output (HTML, screenshots)
 *       images/   — AI-generated images
 *       code/     — AI-generated code files
 *     projects/
 *       files/    — project-level files
 *       images/   — project thumbnails, assets
 *     avatars/    — user profile pictures
 *     knowledge/  — uploaded knowledge base docs
 *
 * Default upload path: chats/files/ or chats/images/
 */

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME ?? 'pulse'

if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
  // Don't throw at import time — let the API routes handle the error gracefully
  console.warn('[R2] Missing credentials. Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY in .env')
}

const s3Client = new S3Client({
  region: 'auto',
  endpoint: `https://${R2_ACCOUNT_ID ?? 'missing'}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID ?? 'missing',
    secretAccessKey: R2_SECRET_ACCESS_KEY ?? 'missing',
  },
})

const IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
  'image/bmp',
  'image/tiff',
])

const IMAGE_EXTENSIONS = /\.(jpg|jpeg|png|gif|webp|svg|bmp|tiff)$/i

export type R2Section = 'chats' | 'generated' | 'projects' | 'avatars' | 'knowledge'
export type R2Folder = 'files' | 'images' | 'websites' | 'code'

export interface R2UploadResult {
  key: string
  bucket: string
  section: R2Section
  folder: R2Folder
  name: string
  size: number
  mimeType: string
  publicUrl: string | null
}

/**
 * Determines whether a file is an image based on MIME type and extension.
 */
export function isImageFile(filename: string, mimeType?: string): boolean {
  if (mimeType && IMAGE_MIME_TYPES.has(mimeType.toLowerCase())) return true
  if (IMAGE_EXTENSIONS.test(filename)) return true
  return false
}

/**
 * Uploads a file to R2, routing to the appropriate section/folder.
 * Defaults to the "chats" section.
 */
export async function uploadToR2(params: {
  filename: string
  buffer: Buffer | Uint8Array
  mimeType?: string
  section?: R2Section
}): Promise<R2UploadResult> {
  const section = params.section ?? 'chats'
  const folder: R2Folder = isImageFile(params.filename, params.mimeType) ? 'images' : 'files'

  // Map section → allowed folders. For chats/projects we use files|images.
  // For generated we use websites|images|code. For avatars/knowledge, flat.
  let key: string
  const safeName = params.filename.replace(/[^a-zA-Z0-9._-]/g, '_')
  const timestamp = Date.now()

  if (section === 'avatars') {
    key = `avatars/${timestamp}-${safeName}`
  } else if (section === 'knowledge') {
    key = `knowledge/${timestamp}-${safeName}`
  } else {
    key = `${section}/${folder}/${timestamp}-${safeName}`
  }

  await s3Client.send(
    new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
      Body: params.buffer,
      ContentType: params.mimeType ?? 'application/octet-stream',
    })
  )

  return {
    key,
    bucket: R2_BUCKET_NAME,
    section,
    folder,
    name: params.filename,
    size: params.buffer.byteLength,
    mimeType: params.mimeType ?? 'application/octet-stream',
    publicUrl: getR2PublicUrl(key),
  }
}

export interface R2FileEntry {
  key: string
  name: string
  folder: 'files' | 'images'
  size: number
  lastModified?: Date
}

/**
 * Lists files in the bucket, optionally filtered by folder.
 */
export async function listR2Files(folder?: 'files' | 'images'): Promise<R2FileEntry[]> {
  const command = new ListObjectsV2Command({
    Bucket: R2_BUCKET_NAME,
    Prefix: folder ? `${folder}/` : undefined,
  })
  const response = await s3Client.send(command)
  if (!response.Contents) return []
  return response.Contents.map((obj) => {
    const key = obj.Key ?? ''
    const objFolder = key.startsWith('images/') ? 'images' : 'files'
    return {
      key,
      name: key.split('/').pop() ?? key,
      folder: objFolder as 'files' | 'images',
      size: obj.Size ?? 0,
      lastModified: obj.LastModified,
    }
  })
}

/**
 * Deletes a file from R2 by its full key (e.g. "files/12345-app.tsx").
 */
export async function deleteR2File(key: string): Promise<void> {
  await s3Client.send(
    new DeleteObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
    })
  )
}

/**
 * Fetches a file's body from R2 by key. Returns the stream as a Buffer.
 */
export async function getR2File(key: string): Promise<{ buffer: Buffer; mimeType?: string } | null> {
  const response = await s3Client.send(
    new GetObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
    })
  )
  if (!response.Body) return null
  const chunks: Uint8Array[] = []
  for await (const chunk of response.Body as AsyncIterable<Uint8Array>) {
    chunks.push(chunk)
  }
  return {
    buffer: Buffer.concat(chunks),
    mimeType: response.ContentType,
  }
}

/**
 * Public URL for an R2 object. Requires the bucket to have a public development URL
 * configured (R2 > Settings > Public Development URL). If not set, returns null.
 */
export function getR2PublicUrl(key: string): string | null {
  const publicUrl = process.env.R2_PUBLIC_URL
  if (!publicUrl) return null
  return `${publicUrl.replace(/\/$/, '')}/${key}`
}

/**
 * Check if R2 is configured (all required env vars present).
 */
export function isR2Configured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
    process.env.R2_ACCESS_KEY_ID &&
    process.env.R2_SECRET_ACCESS_KEY &&
    !process.env.R2_ACCESS_KEY_ID.includes('your_')
  )
}
