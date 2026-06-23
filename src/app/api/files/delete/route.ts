import { NextRequest, NextResponse } from 'next/server'
import { deleteR2File, isR2Configured } from '@/lib/r2'

export const runtime = 'nodejs'

/**
 * DELETE /api/files/delete?key=files/12345-app.tsx
 * Deletes a file from R2 by its full key.
 */
export async function DELETE(request: NextRequest) {
  if (!isR2Configured()) {
    return NextResponse.json({ error: 'R2 not configured' }, { status: 500 })
  }

  try {
    const key = request.nextUrl.searchParams.get('key')
    if (!key) {
      return NextResponse.json({ error: 'Missing key parameter' }, { status: 400 })
    }
    await deleteR2File(key)
    return NextResponse.json({ success: true, key })
  } catch (error) {
    console.error('[/api/files DELETE] Error:', error)
    return NextResponse.json({ error: 'Failed to delete file' }, { status: 500 })
  }
}
