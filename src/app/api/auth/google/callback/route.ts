import { NextRequest, NextResponse } from 'next/server'
import { query, execute, generateId } from '@/lib/d1'
import { createSession } from '@/lib/auth'

export const runtime = 'nodejs'

/**
 * GET /api/auth/google/callback
 * Google redirects here after the user consents. We:
 * 1. Exchange the code for an access token
 * 2. Use the token to fetch the user's Google profile
 * 3. Find or create the user in D1
 * 4. Create a session and redirect to the dashboard
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const error = searchParams.get('error')

  if (error) {
    return NextResponse.redirect(new URL(`/#login?error=${error}`, request.url))
  }

  if (!code) {
    return NextResponse.redirect(new URL('/#login', request.url))
  }

  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  const redirectUri = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/api/auth/google/callback'

  // 1. Exchange code for access token
  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId!,
      client_secret: clientSecret!,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  })

  if (!tokenResponse.ok) {
    console.error('[google callback] Token exchange failed:', await tokenResponse.text())
    return NextResponse.redirect(new URL('/#login?error=token_exchange_failed', request.url))
  }

  const tokenData = await tokenResponse.json()
  const accessToken = tokenData.access_token

  // 2. Fetch user profile from Google
  const profileResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  })

  if (!profileResponse.ok) {
    console.error('[google callback] Profile fetch failed:', await profileResponse.text())
    return NextResponse.redirect(new URL('/#login?error=profile_fetch_failed', request.url))
  }

  const profile = await profileResponse.json()
  const email = profile.email?.toLowerCase()
  if (!email) {
    return NextResponse.redirect(new URL('/#login?error=no_email', request.url))
  }

  // 3. Find or create the user in D1
  const existing = await query<{ id: string }>(
    `SELECT id FROM "User" WHERE email = ?`,
    [email]
  )

  let userId: string

  if (existing.length > 0) {
    // User exists — log them in
    userId = existing[0].id
  } else {
    // Create a new user (no password — Google auth only)
    userId = generateId()
    const now = new Date().toISOString()
    const firstName = profile.given_name || ''
    const lastName = profile.family_name || ''
    const nickname = profile.given_name || null
    const avatarUrl = profile.picture || null
    // Generate a random password hash (never used, but column is NOT NULL)
    const passwordHash = `google-oauth-${Math.random().toString(36)}`

    await execute(
      `INSERT INTO "User" (id, email, firstName, lastName, nickname, passwordHash, avatarUrl, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, email, firstName, lastName, nickname, passwordHash, avatarUrl, now, now]
    )
  }

  // 4. Create a session
  await createSession(userId)

  // 5. Redirect to the dashboard
  return NextResponse.redirect(new URL('/#app', request.url))
}
