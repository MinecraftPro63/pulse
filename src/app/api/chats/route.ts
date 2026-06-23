import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export const runtime = 'nodejs'

/**
 * GET /api/chats
 * List all chats for the current user, most recent first.
 */
export async function GET() {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const chats = await db.chat.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: 'desc' },
    include: {
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        select: { content: true, createdAt: true, role: true },
      },
    },
  })

  return NextResponse.json({
    chats: chats.map((c) => ({
      id: c.id,
      title: c.title,
      model: c.model,
      pinned: c.pinned,
      updatedAt: c.updatedAt.toISOString(),
      createdAt: c.createdAt.toISOString(),
      lastMessage: c.messages[0]
        ? {
            content: c.messages[0].content.slice(0, 120),
            role: c.messages[0].role,
            createdAt: c.messages[0].createdAt.toISOString(),
          }
        : null,
    })),
  })
}

/**
 * POST /api/chats
 * Create a new chat.
 * Body: { title?, model? }
 */
export async function POST(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { title, model } = await request.json()
    const chat = await db.chat.create({
      data: {
        title: title || 'New chat',
        model: model || 'claude-opus-4-8',
        userId: user.id,
      },
    })
    return NextResponse.json({
      chat: {
        id: chat.id,
        title: chat.title,
        model: chat.model,
        pinned: chat.pinned,
        createdAt: chat.createdAt.toISOString(),
        updatedAt: chat.updatedAt.toISOString(),
      },
    })
  } catch (error) {
    console.error('[/api/chats POST] Error:', error)
    return NextResponse.json({ error: 'Failed to create chat' }, { status: 500 })
  }
}
