import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export const runtime = 'nodejs'

/**
 * GET /api/chats/[id]/messages
 * List messages in a chat.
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
  const chat = await db.chat.findFirst({ where: { id, userId: user.id } })
  if (!chat) {
    return NextResponse.json({ error: 'Chat not found' }, { status: 404 })
  }

  const messages = await db.message.findMany({
    where: { chatId: id },
    orderBy: { createdAt: 'asc' },
  })

  return NextResponse.json({
    messages: messages.map((m) => ({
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
  })
}

/**
 * POST /api/chats/[id]/messages
 * Add a message to a chat.
 * Body: { role, content, tokens?, attachments?, thoughtProcess?, fileActivity?, todos?, citations? }
 */
export async function POST(
  request: NextRequest,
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

  const body = await request.json()
  const {
    role,
    content,
    tokens,
    attachments,
    thoughtProcess,
    fileActivity,
    todos,
    citations,
  } = body

  if (!role || !content) {
    return NextResponse.json({ error: 'role and content are required' }, { status: 400 })
  }

  const message = await db.message.create({
    data: {
      chatId: id,
      role,
      content,
      tokens: tokens ?? null,
      attachments: attachments ? JSON.stringify(attachments) : null,
      thoughtProcess: thoughtProcess ?? null,
      fileActivity: fileActivity ? JSON.stringify(fileActivity) : null,
      todos: todos ? JSON.stringify(todos) : null,
      citations: citations ? JSON.stringify(citations) : null,
    },
  })

  // Touch the chat's updatedAt
  await db.chat.update({ where: { id }, data: { updatedAt: new Date() } })

  return NextResponse.json({
    message: {
      id: message.id,
      role: message.role,
      content: message.content,
      tokens: message.tokens,
      createdAt: message.createdAt.toISOString(),
    },
  })
}
