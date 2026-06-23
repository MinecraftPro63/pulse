import { NextRequest, NextResponse } from 'next/server'
import { listR2Files, isR2Configured } from '@/lib/r2'

export const runtime = 'nodejs'

/**
 * GET /api/files?folder=files|images
 * Lists files in the R2 bucket, optionally filtered by folder.
 */
export async function GET(request: NextRequest) {
  if (!isR2Configured()) {
    return NextResponse.json(
      { error: 'R2 not configured' },
      { status: 500 }
    )
  }

  try {
    const folderParam = request.nextUrl.searchParams.get('folder')
    const folder =
      folderParam === 'files' || folderParam === 'images' ? folderParam : undefined
    const files = await listR2Files(folder)
    return NextResponse.json({ files })
  } catch (error) {
    console.error('[/api/files GET] Error:', error)
    return NextResponse.json({ error: 'Failed to list files' }, { status: 500 })
  }
}
