import { NextRequest, NextResponse } from 'next/server'
import { query, execute, generateId } from '@/lib/d1'
import { getCurrentUser } from '@/lib/auth'

export const runtime = 'nodejs'

interface ChatRow {
  id: string
  title: string
  model: string
  pinned: number
  createdAt: string
  updatedAt: string
}

interface LastMessageRow {
  content: string
  role: string
  createdAt: string
}

export async function GET() {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const chats = await query<ChatRow>(
    `SELECT id, title, model, pinned, createdAt, updatedAt FROM "Chat" WHERE userId = ? ORDER BY updatedAt DESC`,
    [user.id]
  )

  // Fetch last message for each chat
  const chatsWithMessages = await Promise.all(
    chats.map(async (c) => {
      const lastMessages = await query<LastMessageRow>(
        `SELECT content, role, createdAt FROM "Message" WHERE chatId = ? ORDER BY createdAt DESC LIMIT 1`,
        [c.id]
      )
      return {
        id: c.id,
        title: c.title,
        model: c.model,
        pinned: Boolean(c.pinned),
        updatedAt: c.updatedAt,
        createdAt: c.createdAt,
        lastMessage: lastMessages[0]
          ? {
              content: lastMessages[0].content.slice(0, 120),
              role: lastMessages[0].role,
              createdAt: lastMessages[0].createdAt,
            }
          : null,
      }
    })
  )

  return NextResponse.json({ chats: chatsWithMessages })
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { title, model } = await request.json()
    const id = generateId()
    const now = new Date().toISOString()
    await execute(
      `INSERT INTO "Chat" (id, title, userId, model, pinned, createdAt, updatedAt) VALUES (?, ?, ?, ?, 0, ?, ?)`,
      [id, title || 'New chat', user.id, model || 'gemini-2.5-flash', now, now]
    )
    return NextResponse.json({
      chat: {
        id,
        title: title || 'New chat',
        model: model || 'gemini-2.5-flash',
        pinned: false,
        createdAt: now,
        updatedAt: now,
      },
    })
  } catch (error) {
    console.error('[/api/chats POST] Error:', error)
    return NextResponse.json({ error: 'Failed to create chat' }, { status: 500 })
  }
}
