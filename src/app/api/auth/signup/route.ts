import { NextRequest, NextResponse } from 'next/server'
import { query, execute, generateId } from '@/lib/d1'
import { hashPassword, createSession } from '@/lib/auth'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  try {
    const { firstName, lastName, nickname, email, password } = await request.json()
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
    }
    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 })
    }
    if (!firstName || !lastName) {
      return NextResponse.json({ error: 'First name and last name are required' }, { status: 400 })
    }

    const existing = await query<{ id: string }>(
      `SELECT id FROM "User" WHERE email = ?`,
      [email.toLowerCase()]
    )
    if (existing.length > 0) {
      return NextResponse.json({ error: 'An account with this email already exists' }, { status: 409 })
    }

    const passwordHash = await hashPassword(password)
    const id = generateId()
    const now = new Date().toISOString()
    await execute(
      `INSERT INTO "User" (id, email, firstName, lastName, nickname, passwordHash, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, email.toLowerCase(), firstName, lastName, nickname || null, passwordHash, now, now]
    )

    await createSession(id)
    return NextResponse.json({
      user: { id, email: email.toLowerCase(), firstName, lastName, nickname: nickname || null, avatarUrl: null },
    })
  } catch (error) {
    console.error('[/api/auth/signup] Error:', error)
    return NextResponse.json({ error: 'Signup failed' }, { status: 500 })
  }
}
