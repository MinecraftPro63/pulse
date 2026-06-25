import { NextResponse } from 'next/server'
import { query, execute } from '@/lib/d1'
import { getCurrentUser, destroySession } from '@/lib/auth'

export const runtime = 'nodejs'

/**
 * DELETE /api/auth/account
 * Permanently deletes the current user's account and all associated data:
 * - All messages in their chats
 * - All chats
 * - All sessions
 * - The user record itself
 *
 * This action is irreversible.
 */
export async function DELETE() {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    // Get all chat IDs for this user (so we can delete messages)
    const chats = await query<{ id: string }>(
      `SELECT id FROM "Chat" WHERE userId = ?`,
      [user.id]
    )

    // Delete messages for each chat
    for (const chat of chats) {
      await execute(`DELETE FROM "Message" WHERE chatId = ?`, [chat.id])
    }

    // Delete all chats
    await execute(`DELETE FROM "Chat" WHERE userId = ?`, [user.id])

    // Delete all sessions (logs out all devices)
    await execute(`DELETE FROM "Session" WHERE userId = ?`, [user.id])

    // Delete the user record
    await execute(`DELETE FROM "User" WHERE id = ?`, [user.id])

    // Clear the session cookie
    await destroySession()

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[/api/auth/account DELETE] Error:', error)
    return NextResponse.json({ error: 'Failed to delete account' }, { status: 500 })
  }
}
