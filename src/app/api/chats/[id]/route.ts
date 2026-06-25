import { NextRequest, NextResponse } from 'next/server'
import { query, execute } from '@/lib/d1'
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

interface MessageRow {
  id: string
  role: string
  content: string
  tokens: number | null
  inputTokens: number | null
  outputTokens: number | null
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
  const chats = await query<ChatRow>(
    `SELECT id, title, model, pinned, createdAt, updatedAt FROM "Chat" WHERE id = ? AND userId = ?`,
    [id, user.id]
  )
  if (chats.length === 0) {
    return NextResponse.json({ error: 'Chat not found' }, { status: 404 })
  }

  const messages = await query<MessageRow>(
    `SELECT id, role, content, tokens, inputTokens, outputTokens, attachments, thoughtProcess, fileActivity, todos, citations, createdAt FROM "Message" WHERE chatId = ? ORDER BY createdAt ASC`,
    [id]
  )

  return NextResponse.json({
    chat: {
      id: chats[0].id,
      title: chats[0].title,
      model: chats[0].model,
      pinned: Boolean(chats[0].pinned),
      createdAt: chats[0].createdAt,
      updatedAt: chats[0].updatedAt,
      messages: messages.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        tokens: m.tokens,
        inputTokens: m.inputTokens ?? undefined,
        outputTokens: m.outputTokens ?? undefined,
        thoughtProcess: m.thoughtProcess ?? undefined,
        fileActivity: m.fileActivity ? JSON.parse(m.fileActivity) : undefined,
        todos: m.todos ? JSON.parse(m.todos) : undefined,
        citations: m.citations ? JSON.parse(m.citations) : undefined,
        attachments: m.attachments ? JSON.parse(m.attachments) : undefined,
        createdAt: m.createdAt,
      })),
    },
  })
}

export async function PATCH(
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
  const updates: string[] = []
  const values: (string | number | null)[] = []

  if (body.title !== undefined) {
    updates.push('title = ?')
    values.push(body.title)
  }
  if (body.pinned !== undefined) {
    updates.push('pinned = ?')
    values.push(body.pinned ? 1 : 0)
  }
  if (body.model !== undefined) {
    updates.push('model = ?')
    values.push(body.model)
  }
  updates.push('updatedAt = ?')
  values.push(new Date().toISOString())

  if (updates.length > 1) {
    values.push(id)
    await execute(`UPDATE "Chat" SET ${updates.join(', ')} WHERE id = ?`, values)
  }

  return NextResponse.json({ success: true })
}

export async function DELETE(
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

  // Delete messages first, then chat
  await execute(`DELETE FROM "Message" WHERE chatId = ?`, [id])
  await execute(`DELETE FROM "Chat" WHERE id = ?`, [id])

  return NextResponse.json({ success: true })
}
