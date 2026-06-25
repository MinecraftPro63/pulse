import { NextRequest, NextResponse } from 'next/server'
import { query, execute, generateId } from '@/lib/d1'
import { getCurrentUser } from '@/lib/auth'

export const runtime = 'nodejs'

interface MessageRow {
  id: string
  role: string
  content: string
  tokens: number | null
  attachments: string | null
  thoughtProcess: string | null
  fileActivity: string | null
  todos: string | null
  citations: string | null
  createdAt: string
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const chats = await query<{ id: string }>(
    `SELECT id FROM "Chat" WHERE id = ? AND userId = ?`,
    [id, user.id]
  )
  if (chats.length === 0) {
    return NextResponse.json({ error: 'Chat not found' }, { status: 404 })
  }

  const messages = await query<MessageRow>(
    `SELECT id, role, content, tokens, attachments, thoughtProcess, fileActivity, todos, citations, createdAt FROM "Message" WHERE chatId = ? ORDER BY createdAt ASC`,
    [id]
  )

  return NextResponse.json({
    messages: messages.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      tokens: m.tokens,
      thoughtProcess: m.thoughtProcess ?? undefined,
      fileActivity: m.fileActivity ? JSON.parse(m.fileActivity) : undefined,
      todos: m.todos ? JSON.parse(m.todos) : undefined,
      citations: m.citations ? JSON.parse(m.citations) : undefined,
      attachments: m.attachments ? JSON.parse(m.attachments) : undefined,
      createdAt: m.createdAt,
    })),
  })
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const chats = await query<{ id: string }>(
    `SELECT id FROM "Chat" WHERE id = ? AND userId = ?`,
    [id, user.id]
  )
  if (chats.length === 0) {
    return NextResponse.json({ error: 'Chat not found' }, { status: 404 })
  }

  const body = await request.json()
  const {
    role,
    content,
    tokens,
    inputTokens,
    outputTokens,
    attachments,
    thoughtProcess,
    fileActivity,
    todos,
    citations,
  } = body

  if (!role || !content) {
    return NextResponse.json({ error: 'role and content are required' }, { status: 400 })
  }

  const msgId = generateId()
  const now = new Date().toISOString()
  await execute(
    `INSERT INTO "Message" (id, chatId, role, content, tokens, inputTokens, outputTokens, attachments, thoughtProcess, fileActivity, todos, citations, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      msgId,
      id,
      role,
      content,
      tokens ?? null,
      inputTokens ?? null,
      outputTokens ?? null,
      attachments ? JSON.stringify(attachments) : null,
      thoughtProcess ?? null,
      fileActivity ? JSON.stringify(fileActivity) : null,
      todos ? JSON.stringify(todos) : null,
      citations ? JSON.stringify(citations) : null,
      now,
    ]
  )

  // Touch the chat's updatedAt
  await execute(`UPDATE "Chat" SET updatedAt = ? WHERE id = ?`, [now, id])

  return NextResponse.json({
    message: { id: msgId, role, content, tokens: tokens ?? null, createdAt: now },
  })
}
