import { query, execute, generateId } from '@/lib/d1'
import bcrypt from 'bcryptjs'
import { cookies } from 'next/headers'
import crypto from 'crypto'

const SESSION_COOKIE = 'pulse-session'
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 30 // 30 days

export interface AuthUser {
  id: string
  email: string
  firstName: string | null
  lastName: string | null
  nickname: string | null
  avatarUrl: string | null
}

interface UserRow {
  id: string
  email: string
  firstName: string | null
  lastName: string | null
  nickname: string | null
  avatarUrl: string | null
  passwordHash: string
  claudeApiKey: string | null
  openaiApiKey: string | null
  geminiApiKey: string | null
  systemPrompt: string | null
  createdAt: string
  updatedAt: string
}

/**
 * Hash a password using bcrypt.
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

/**
 * Verify a password against a bcrypt hash.
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

/**
 * Create a new session for a user and set the cookie.
 */
export async function createSession(userId: string): Promise<void> {
  const token = crypto.randomBytes(32).toString('hex')
  const now = new Date()
  const expiresAt = new Date(now.getTime() + SESSION_DURATION_MS)

  await execute(
    `INSERT INTO "Session" (id, token, userId, createdAt, expiresAt) VALUES (?, ?, ?, ?, ?)`,
    [generateId(), token, userId, now.toISOString(), expiresAt.toISOString()]
  )

  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  })
}

/**
 * Get the current authenticated user from the session cookie.
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get(SESSION_COOKIE)?.value
    if (!token) return null

    const sessions = await query<{ token: string; userId: string; expiresAt: string }>(
      `SELECT token, userId, expiresAt FROM "Session" WHERE token = ?`,
      [token]
    )
    if (sessions.length === 0) return null

    const session = sessions[0]
    if (new Date(session.expiresAt) < new Date()) {
      await execute(`DELETE FROM "Session" WHERE token = ?`, [token])
      return null
    }

    const users = await query<UserRow>(
      `SELECT * FROM "User" WHERE id = ?`,
      [session.userId]
    )
    if (users.length === 0) return null

    const user = users[0]
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      nickname: user.nickname,
      avatarUrl: user.avatarUrl,
    }
  } catch {
    return null
  }
}

/**
 * Destroy the current session and clear the cookie.
 */
export async function destroySession(): Promise<void> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (token) {
    try {
      await execute(`DELETE FROM "Session" WHERE token = ?`, [token])
    } catch {
      // ignore
    }
  }
  cookieStore.delete(SESSION_COOKIE)
}

/**
 * Get the full user record (including API keys) — for settings.
 */
export async function getFullUser(userId: string): Promise<UserRow | null> {
  const users = await query<UserRow>(`SELECT * FROM "User" WHERE id = ?`, [userId])
  return users[0] ?? null
}
