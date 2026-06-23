import { NextRequest, NextResponse } from 'next/server'
import { uploadToR2, isR2Configured } from '@/lib/r2'

export const runtime = 'nodejs'
export const maxDuration = 60

/**
 * POST /api/upload
 * Accepts a single file as multipart/form-data and uploads it to R2.
 * Routes to files/ or images/ folder based on the file's MIME type.
 *
 * Form fields:
 *   - file: the file to upload
 *
 * Returns:
 *   200: { key, bucket, folder, name, size, mimeType }
 *   400: { error } — no file provided
 *   500: { error } — upload failed or R2 not configured
 */
export async function POST(request: NextRequest) {
  if (!isR2Configured()) {
    return NextResponse.json(
      {
        error: 'R2 not configured. Set R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY in .env',
      },
      { status: 500 }
    )
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file')

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // 50 MB limit
    if (file.size > 50 * 1024 * 1024) {
      return NextResponse.json({ error: 'File too large (max 50 MB)' }, { status: 413 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const sectionParam = formData.get('section') as string | null
    const validSections = ['chats', 'generated', 'projects', 'avatars', 'knowledge'] as const
    const section = validSections.includes(sectionParam as typeof validSections[number])
      ? (sectionParam as typeof validSections[number])
      : 'chats'

    const result = await uploadToR2({
      filename: file.name,
      buffer,
      mimeType: file.type || undefined,
      section,
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error('[/api/upload] Error:', error)
    const message = error instanceof Error ? error.message : 'Upload failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
