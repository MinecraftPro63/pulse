import { NextRequest, NextResponse } from 'next/server'
import { query, execute } from '@/lib/d1'
import { getCurrentUser } from '@/lib/auth'

export const runtime = 'nodejs'

interface SettingsRow {
  claudeApiKey: string | null
  openaiApiKey: string | null
  geminiApiKey: string | null
  systemPrompt: string | null
  firstName: string | null
  lastName: string | null
  nickname: string | null
  email: string
  showTokens: number
}

export async function GET() {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const rows = await query<SettingsRow>(
    `SELECT claudeApiKey, openaiApiKey, geminiApiKey, systemPrompt, firstName, lastName, nickname, email, showTokens FROM "User" WHERE id = ?`,
    [user.id]
  )
  if (rows.length === 0) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  const u = rows[0]
  return NextResponse.json({
    settings: {
      claudeApiKey: maskKey(u.claudeApiKey),
      openaiApiKey: maskKey(u.openaiApiKey),
      geminiApiKey: maskKey(u.geminiApiKey),
      systemPrompt: u.systemPrompt ?? '',
      firstName: u.firstName ?? '',
      lastName: u.lastName ?? '',
      nickname: u.nickname ?? '',
      email: u.email,
      showTokens: Boolean(u.showTokens),
    },
  })
}

export async function PUT(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const updates: string[] = []
    const values: (string | null)[] = []

    if (body.claudeApiKey !== undefined && body.claudeApiKey !== null) {
      updates.push('claudeApiKey = ?')
      values.push(body.claudeApiKey || null)
    }
    if (body.openaiApiKey !== undefined && body.openaiApiKey !== null) {
      updates.push('openaiApiKey = ?')
      values.push(body.openaiApiKey || null)
    }
    if (body.geminiApiKey !== undefined && body.geminiApiKey !== null) {
      updates.push('geminiApiKey = ?')
      values.push(body.geminiApiKey || null)
    }
    if (body.systemPrompt !== undefined && body.systemPrompt !== null) {
      updates.push('systemPrompt = ?')
      values.push(body.systemPrompt || null)
    }
    if (body.firstName !== undefined) {
      updates.push('firstName = ?')
      values.push(body.firstName || null)
    }
    if (body.lastName !== undefined) {
      updates.push('lastName = ?')
      values.push(body.lastName || null)
    }
    if (body.nickname !== undefined) {
      updates.push('nickname = ?')
      values.push(body.nickname || null)
    }
    if (body.showTokens !== undefined) {
      updates.push('showTokens = ?')
      values.push(body.showTokens ? 1 : 0)
    }

    updates.push('updatedAt = ?')
    values.push(new Date().toISOString())

    if (updates.length > 1) {
      values.push(user.id)
      await execute(`UPDATE "User" SET ${updates.join(', ')} WHERE id = ?`, values)
    }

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
