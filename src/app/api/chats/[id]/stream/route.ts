import { NextRequest } from 'next/server'
import { query } from '@/lib/d1'
import { getCurrentUser } from '@/lib/auth'
import { getSystemPrompt, type ChatMessageForAI } from '@/lib/ai'

export const runtime = 'nodejs'
export const maxDuration = 120

/**
 * POST /api/chats/[id]/stream
 * Streams the AI response live using Server-Sent Events.
 *
 * Events sent:
 *   data: {"type":"thinking","content":"..."}     — AI's reasoning
 *   data: {"type":"content","content":"chunk"}     — Response text chunk
 *   data: {"type":"done","tokens":614,"inputTokens":194,"outputTokens":420}
 *   data: {"type":"error","error":"message"}
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const { id } = await params
  const { model } = await request.json()

  // Get all messages in this chat
  const messages = await query<{ role: string; content: string }>(
    `SELECT role, content FROM "Message" WHERE chatId = ? ORDER BY createdAt ASC`,
    [id]
  )

  if (messages.length === 0) {
    return new Response(JSON.stringify({ error: 'No messages' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // Build the system prompt
  const systemPrompt = await getSystemPrompt(user.id)

  const aiMessages: ChatMessageForAI[] = [
    { role: 'system', content: systemPrompt },
    ...messages.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
  ]

  const useZai = model === 'pulse-ai' || !model

  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: Record<string, unknown>) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`))
      }

      try {
        if (useZai) {
          const ZAI = (await import('z-ai-web-dev-sdk')).default
          const zai = await ZAI.create()

          const systemMsg = aiMessages.find((m) => m.role === 'system')
          const conversationMessages = aiMessages.filter((m) => m.role !== 'system')

          const response = await zai.chat.completions.create({
            messages: [
              ...(systemMsg ? [{ role: 'system' as const, content: systemMsg.content }] : []),
              ...conversationMessages.map((m) => ({
                role: m.role as 'user' | 'assistant',
                content: m.content,
              })),
            ],
            stream: true,
            thinking: { type: 'enabled' },
          })

          let inputTokens = 0
          let outputTokens = 0

          for await (const chunk of response) {
            const delta = chunk.choices?.[0]?.delta
            if (!delta) continue

            if (delta.reasoning_content) {
              send({ type: 'thinking', content: delta.reasoning_content })
            }
            if (delta.content) {
              send({ type: 'content', content: delta.content })
            }
            if (chunk.usage) {
              inputTokens = chunk.usage.prompt_tokens || 0
              outputTokens = chunk.usage.completion_tokens || 0
            }
          }

          send({
            type: 'done',
            tokens: inputTokens + outputTokens,
            inputTokens,
            outputTokens,
          })
        } else {
          // Non-Z.ai: call normally, send as one chunk
          const { callAI } = await import('@/lib/ai')
          const result = await callAI(user.id, model, aiMessages)
          send({ type: 'content', content: result.content })
          send({
            type: 'done',
            tokens: result.tokens,
            inputTokens: result.inputTokens,
            outputTokens: result.outputTokens,
          })
        }
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'AI call failed'
        send({ type: 'error', error: msg })
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  })
}
