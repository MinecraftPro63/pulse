import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export const runtime = 'nodejs'

/**
 * GET /api/settings
 * Returns the user's API keys (masked) and system prompt.
 */
export async function GET() {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const dbUser = await db.user.findUnique({
    where: { id: user.id },
    select: {
      claudeApiKey: true,
      openaiApiKey: true,
      geminiApiKey: true,
      systemPrompt: true,
      firstName: true,
      lastName: true,
      nickname: true,
      email: true,
    },
  })

  if (!dbUser) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  return NextResponse.json({
    settings: {
      // Mask API keys — show only whether they're set + last 4 chars
      claudeApiKey: maskKey(dbUser.claudeApiKey),
      openaiApiKey: maskKey(dbUser.openaiApiKey),
      geminiApiKey: maskKey(dbUser.geminiApiKey),
      systemPrompt: dbUser.systemPrompt ?? '',
      firstName: dbUser.firstName ?? '',
      lastName: dbUser.lastName ?? '',
      nickname: dbUser.nickname ?? '',
      email: dbUser.email,
    },
  })
}

/**
 * PUT /api/settings
 * Updates the user's API keys and/or system prompt.
 * Body: { claudeApiKey?, openaiApiKey?, geminiApiKey?, systemPrompt? }
 * Pass empty string to clear a key. Pass null to skip updating it.
 */
export async function PUT(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const data: Record<string, string | null> = {}

    // Only update fields that are explicitly provided (not null)
    // Empty string clears the key; a non-empty string sets it
    if (body.claudeApiKey !== undefined && body.claudeApiKey !== null) {
      data.claudeApiKey = body.claudeApiKey || null
    }
    if (body.openaiApiKey !== undefined && body.openaiApiKey !== null) {
      data.openaiApiKey = body.openaiApiKey || null
    }
    if (body.geminiApiKey !== undefined && body.geminiApiKey !== null) {
      data.geminiApiKey = body.geminiApiKey || null
    }
    if (body.systemPrompt !== undefined && body.systemPrompt !== null) {
      data.systemPrompt = body.systemPrompt || null
    }
    // Profile fields
    if (body.firstName !== undefined) {
      data.firstName = body.firstName || null
    }
    if (body.lastName !== undefined) {
      data.lastName = body.lastName || null
    }
    if (body.nickname !== undefined) {
      data.nickname = body.nickname || null
    }

    await db.user.update({
      where: { id: user.id },
      data,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[/api/settings PUT] Error:', error)
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 })
  }
}

function maskKey(key: string | null): string {
  if (!key) return ''
  if (key.length <= 8) return '••••'
  return `••••••••${key.slice(-4)}`
}
