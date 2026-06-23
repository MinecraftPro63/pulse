import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export const runtime = 'nodejs'

/**
 * GET /api/chats/[id]
 * Get a chat with all its messages.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const chat = await db.chat.findFirst({
    where: { id, userId: user.id },
    include: {
      messages: { orderBy: { createdAt: 'asc' } },
    },
  })
  if (!chat) {
    return NextResponse.json({ error: 'Chat not found' }, { status: 404 })
  }

  return NextResponse.json({
    chat: {
      id: chat.id,
      title: chat.title,
      model: chat.model,
      pinned: chat.pinned,
      createdAt: chat.createdAt.toISOString(),
      updatedAt: chat.updatedAt.toISOString(),
      messages: chat.messages.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        tokens: m.tokens,
        thoughtProcess: m.thoughtProcess,
        fileActivity: m.fileActivity ? JSON.parse(m.fileActivity) : undefined,
        todos: m.todos ? JSON.parse(m.todos) : undefined,
        citations: m.citations ? JSON.parse(m.citations) : undefined,
        attachments: m.attachments ? JSON.parse(m.attachments) : undefined,
        createdAt: m.createdAt.toISOString(),
      })),
    },
  })
}

/**
 * PATCH /api/chats/[id]
 * Update chat (title, pinned, model).
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const { title, pinned, model } = await request.json()

  const chat = await db.chat.findFirst({ where: { id, userId: user.id } })
  if (!chat) {
    return NextResponse.json({ error: 'Chat not found' }, { status: 404 })
  }

  const updated = await db.chat.update({
    where: { id },
    data: {
      ...(title !== undefined && { title }),
      ...(pinned !== undefined && { pinned }),
      ...(model !== undefined && { model }),
    },
  })
  return NextResponse.json({ chat: updated })
}

/**
 * DELETE /api/chats/[id]
 */
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const chat = await db.chat.findFirst({ where: { id, userId: user.id } })
  if (!chat) {
    return NextResponse.json({ error: 'Chat not found' }, { status: 404 })
  }

  await db.chat.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
