import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/d1'
import { verifyPassword, createSession } from '@/lib/auth'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
    }

    const users = await query<{ id: string; email: string; firstName: string | null; lastName: string | null; nickname: string | null; avatarUrl: string | null; passwordHash: string }>(
      `SELECT id, email, firstName, lastName, nickname, avatarUrl, passwordHash FROM "User" WHERE email = ?`,
      [email.toLowerCase()]
    )
    if (users.length === 0) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }

    const user = users[0]
    const valid = await verifyPassword(password, user.passwordHash)
    if (!valid) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }

    await createSession(user.id)
    return NextResponse.json({
      user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, nickname: user.nickname, avatarUrl: user.avatarUrl },
    })
  } catch (error) {
    console.error('[/api/auth/login] Error:', error)
    return NextResponse.json({ error: 'Login failed' }, { status: 500 })
  }
}
