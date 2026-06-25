import { NextRequest } from 'next/server'
import { query, execute, generateId } from '@/lib/d1'
import { getCurrentUser } from '@/lib/auth'
import { getSystemPrompt, streamAI, type ChatMessageForAI } from '@/lib/ai'

export const runtime = 'nodejs'
export const maxDuration = 120

interface SearchResult {
  url: string
  name: string
  snippet: string
  host_name: string
  date?: string
}

/** Decide whether a user message warrants a web search */
function shouldSearchWeb(query: string): boolean {
  const q = query.toLowerCase().trim()
  if (q.length < 15) return false
  const greetings = ['hello','hi','hey','howdy','good morning','good afternoon','good evening','good night','sup','yo','thanks','thank you','thx','ok','okay','cool','nice','great','awesome','got it','i see','understood','makes sense','perfect','sounds good','bye','goodbye','see you','later','gn']
  const cleaned = q.replace(/[!?.,]+$/g, '').trim()
  if (greetings.some((g) => cleaned === g || cleaned === g + '!')) return false
  const codePatterns = [
    /^(create|build|make|generate|write|scaffold|code|develop|design)\s+(a|an|the|me|some)?\s*(website|web ?app|landing page|page|component|html|css|javascript|js|react|next\.?js|dashboard|ui|interface|form|button|navbar|sidebar|footer|header|hero|layout|template|site|app)/i,
    /^(can you|could you|please)\s+(create|build|make|generate|write|code|develop|design)/i,
    /write (me )?(a |some )?(function|script|class|component|hook|api|endpoint|server)/i,
  ]
  if (codePatterns.some((re) => re.test(q))) return false
  return true
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'Content-Type': 'application/json' } })

  const { id } = await params
  const body = await request.json().catch(() => ({}))
  const model = body.model || 'pulse-ai'
  const webSearchEnabled = body.webSearch === true

  const messages = await query<{ role: string; content: string }>(
    `SELECT role, content FROM "Message" WHERE chatId = ? ORDER BY createdAt ASC`,
    [id]
  )
  if (messages.length === 0) return new Response(JSON.stringify({ error: 'No messages' }), { status: 400, headers: { 'Content-Type': 'application/json' } })

  const systemPrompt = await getSystemPrompt(user.id)
  let aiMessages: ChatMessageForAI[] = [
    { role: 'system', content: systemPrompt },
    ...messages.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
  ]

  const encoder = new TextEncoder()
  const abort = new AbortController()
  request.signal.addEventListener('abort', () => abort.abort())
  const send = (data: Record<string, unknown>) => encoder.encode(`data: ${JSON.stringify(data)}\n\n`)

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let contentTotal = ''
      let thinkingTotal = ''
      let tokens = 0, inputTokens = 0, outputTokens = 0
      let aborted = false

      try {
        // Web search (if enabled and message warrants it)
        let citations: SearchResult[] = []
        if (webSearchEnabled) {
          const lastUserMsg = messages.filter((m) => m.role === 'user').pop()
          if (lastUserMsg && shouldSearchWeb(lastUserMsg.content)) {
            try {
              const ZAI = (await import('z-ai-web-dev-sdk')).default
              const zai = await ZAI.create()
              const results = (await zai.functions.invoke('web_search', { query: lastUserMsg.content, num: 3 })) as SearchResult[]
              if (Array.isArray(results) && results.length > 0) {
                citations = results
                controller.enqueue(send({ type: 'citations', citations: citations.map((r) => ({ title: r.name, url: r.url, snippet: r.snippet, host: r.host_name, date: r.date })) }))
                const searchContext = results.map((r, i) => `[${i + 1}] ${r.name}\nURL: ${r.url}\n${r.snippet}`).join('\n\n')
                const contextMessage: ChatMessageForAI = { role: 'system', content: `Web search results for "${lastUserMsg.content}":\n\n${searchContext}\n\nUse these results to inform your response. Cite sources by their number [1], [2], etc. Only cite a source if you actually used information from it. DO NOT generate a Sources list — the UI handles this.` }
                const lastIdx = aiMessages.length - 1
                if (lastIdx >= 0 && aiMessages[lastIdx].role === 'user') {
                  aiMessages = [...aiMessages.slice(0, lastIdx), contextMessage, aiMessages[lastIdx]]
                }
              }
            } catch (e) { console.error('[stream] Web search failed:', e) }
          }
        }

        // Stream the AI response
        await streamAI(user.id, model, aiMessages, (chunk) => {
          if (chunk.type === 'thinking' && chunk.thinking) {
            thinkingTotal += chunk.thinking
            controller.enqueue(send({ type: 'thinking', content: chunk.thinking }))
          } else if (chunk.type === 'content' && chunk.content) {
            contentTotal += chunk.content
            controller.enqueue(send({ type: 'content', content: chunk.content }))
          } else if (chunk.type === 'done') {
            tokens = chunk.tokens ?? 0
            inputTokens = chunk.inputTokens ?? 0
            outputTokens = chunk.outputTokens ?? 0
          } else if (chunk.type === 'error') {
            controller.enqueue(send({ type: 'error', error: chunk.error }))
            aborted = true
          }
        }, abort.signal)

        // Persist the assistant message
        if (!aborted && contentTotal) {
          const aiMsgId = generateId()
          const now = new Date().toISOString()
          const citationsJson = citations.length > 0 ? JSON.stringify(citations.map((r) => ({ title: r.name, url: r.url, snippet: r.snippet, host: r.host_name, date: r.date }))) : null
          await execute(
            `INSERT INTO "Message" (id, chatId, role, content, tokens, inputTokens, outputTokens, thoughtProcess, citations, createdAt) VALUES (?, ?, 'assistant', ?, ?, ?, ?, ?, ?, ?)`,
            [aiMsgId, id, contentTotal, tokens || null, inputTokens || null, outputTokens || null, thinkingTotal || null, citationsJson, now]
          )
          await execute(`UPDATE "Chat" SET updatedAt = ? WHERE id = ?`, [now, id])
          controller.enqueue(send({ type: 'done', tokens, inputTokens, outputTokens, messageId: aiMsgId, citations: citations.length > 0 ? citations.map((r) => ({ title: r.name, url: r.url, snippet: r.snippet, host: r.host_name, date: r.date })) : undefined }))
        }
      } catch (error) {
        controller.enqueue(send({ type: 'error', error: error instanceof Error ? error.message : 'AI call failed' }))
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, { headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' } })
}
