import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/d1'
import { getCurrentUser } from '@/lib/auth'
import { callAI, getSystemPrompt, type ChatMessageForAI } from '@/lib/ai'

export const runtime = 'nodejs'
export const maxDuration = 60

/**
 * POST /api/chats/[id]/ai
 * Sends the chat history to the AI provider and returns the response.
 * Body: { model }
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
  const { model } = await request.json()

  // Get all messages in this chat
  const messages = await query<{ role: string; content: string }>(
    `SELECT role, content FROM "Message" WHERE chatId = ? ORDER BY createdAt ASC`,
    [id]
  )

  if (messages.length === 0) {
    return NextResponse.json({ error: 'No messages to send' }, { status: 400 })
  }

  // Build the system prompt
  const systemPrompt = await getSystemPrompt(user.id)

  // Build messages array for the AI
  const aiMessages: ChatMessageForAI[] = [
    { role: 'system', content: systemPrompt },
    ...messages.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
  ]

  try {
    const response = await callAI(user.id, model || 'gemini-2.0-flash', aiMessages)
    return NextResponse.json(response)
  } catch (error) {
    console.error('[/api/chats/[id]/ai] Error:', error)
    const message = error instanceof Error ? error.message : 'AI call failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
