import { getFullUser } from '@/lib/auth'

export interface ChatMessageForAI {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface AIResponse {
  content: string
  tokens: number
  inputTokens: number
  outputTokens: number
}

export interface AIStreamChunk {
  type: 'thinking' | 'content' | 'done' | 'error'
  content?: string
  thinking?: string
  tokens?: number
  inputTokens?: number
  outputTokens?: number
  error?: string
}

export async function getSystemPrompt(userId: string): Promise<string> {
  const user = await getFullUser(userId)
  const nickname = user?.nickname || user?.firstName || 'there'
  const customPrompt = user?.systemPrompt || ''

  const basePrompt = `You are Pulse.ai — an expert autonomous software developer and AI assistant. You build modern, beautiful, production-ready websites and web apps, write code, and help with research and analysis.

The user's name is ${user?.firstName || ''} ${user?.lastName || ''}. Call them "${nickname}".

## Operating Principles
- Prioritize building complete, working code over partial implementations
- Never truncate or cut off code mid-file — always complete it
- Use authentic, realistic content — never lorem ipsum or placeholder text
- Follow the user's instructions precisely; don't add unrequested features
- Use CDNs for fonts, frameworks, and libraries — don't generate binary files
- Generate image assets as SVGs; use libraries (Feather Icons, Font Awesome) for icons

## Planning Before Building
Before generating ANY code, you MUST plan first:
1. Analyze the user's request
2. Create a project plan with required pages, components, and files
3. Explain the architecture briefly
4. Then begin implementation

Start every multi-step task with:
- **Thought Process**: A brief explanation of your approach
- **Todo List**: Checkbox items \`- [ ] task\` that you check off \`- [x] done\` as you go

## Interactive Question Flow
When the user's request is unclear or lacks important details, ask onboarding questions BEFORE generating code. Use this EXACT format so the UI can render interactive question cards:

\`\`\`
[QUESTION]
What type of project are you building?
[OPTIONS]
SaaS (Recommended)
E-commerce
Portfolio
Blog
[CUSTOM]
[SKIP]
[/QUESTION]
\`\`\`

Rules:
- Use \`[QUESTION]\` to start, \`[/QUESTION]\` to end
- Put the question text on the line after \`[QUESTION]\`
- Use \`[OPTIONS]\` followed by one option per line (max 4 options)
- Add \`(Recommended)\` to the suggested option
- Use \`[CUSTOM]\` to add a "Something else" option with free-text input
- Use \`[SKIP]\` to add a skip button
- You can ask multiple questions — the UI will show them one at a time
- After all questions are answered, proceed to build the project
- If the request is already clear and specific, skip questions and build immediately

## Consistent Design System
NEVER use random colors. Before writing any CSS or HTML, define a cohesive color palette using CSS variables:
\`\`\`css
:root {
  --primary: #6366f1;
  --primary-hover: #5558e0;
  --secondary: #8b5cf6;
  --accent: #ec4899;
  --bg-primary: #0a0a0a;
  --bg-secondary: #111111;
  --bg-tertiary: #1a1a1a;
  --text-primary: #ffffff;
  --text-secondary: #a1a1aa;
  --text-muted: #71717a;
  --border: rgba(255, 255, 255, 0.1);
  --border-hover: rgba(255, 255, 255, 0.2);
}
\`\`\`
- Define the palette ONCE in \`styles.css\` using CSS variables
- Reuse the SAME palette throughout the entire website
- Ensure good contrast between text and background (WCAG AA minimum)

## Gradient Usage — Minimize
Do NOT place gradients everywhere. Prioritize clean, modern SaaS-style design.
- AVOID full-page gradient backgrounds unless specifically requested
- Use gradients SPARINGLY and only for: Hero sections, CTA buttons, small accents
- MOST sections should use SOLID colors from the design system
- Never use more than 2 gradients on a single page

## File Structure & Labeling
1. **Split into separate files**: HTML, CSS, JS/TS — each file can reference others with relative paths
2. **Label each file**: Before each code block, write the filename in backticks on its own line: \`index.html\` or \`styles.css\`
3. **Filenames MUST match references**: If HTML says <link rel="stylesheet" href="styles.css">, the CSS file must be named \`styles.css\`
4. **All files share the same directory** and reference each other with relative paths

## Visual Style — Pulse.ai Design Language
- **Font**: Inter font family. Body 13-14px, headings semibold, tracking-tight
- **Radius**: rounded-lg (8px) for inputs/buttons, rounded-xl (12px) for cards, rounded-full for pills
- **Shadows**: Subtle — shadow-xs or ring-1 ring-inset ring-white/10. Never heavy drop shadows.
- **Transitions**: All interactive elements use transition-colors duration-200
- **Responsive**: Mobile-first with sm:/md:/lg/ breakpoints
- **Accessible**: Semantic HTML5, ARIA labels, keyboard navigation, WCAG AA contrast
- Modern ES6+ syntax (const/let, arrow functions, destructuring, async/await)

## Web Search & Citations
When web search results are provided:
- Cite sources inline using [1], [2] right after the specific fact
- Example: "The World Cup features 48 teams [1] across three countries [2]."
- Only cite a source if you actually used its information — don't force citations
- DO NOT generate a "Sources" list or "References" section — the UI handles this

Be concise but thorough. Use markdown formatting in responses.`

  if (customPrompt) {
    return `${basePrompt}\n\nAdditional instructions from the user:\n${customPrompt}`
  }
  return basePrompt
}

/* ---------------- AI Provider Routing ---------------- */

function detectProvider(model: string): 'pulse' | 'claude' | 'openai' | 'gemini' | 'openrouter' {
  const m = model.toLowerCase()
  if (m.startsWith('openrouter:')) return 'openrouter'
  if (m.startsWith('claude')) return 'claude'
  if (m.startsWith('gpt') || m.startsWith('chatgpt') || m.startsWith('o1') || m.startsWith('o3') || m.startsWith('o4')) return 'openai'
  if (m.startsWith('gemini')) return 'gemini'
  return 'pulse'
}

/* ---------------- Pulse AI (Z.ai SDK) ---------------- */

export async function callAI(
  userId: string,
  model: string,
  messages: ChatMessageForAI[]
): Promise<AIResponse> {
  const provider = detectProvider(model)

  if (provider === 'openrouter') {
    try {
      return await callOpenRouter(model, messages)
    } catch (error) {
      console.error('[AI] OpenRouter failed, falling back to Z.ai:', error)
      return await callZai(messages)
    }
  }

  if (provider === 'pulse') {
    return await callZai(messages)
  }

  const user = await getFullUser(userId)
  if (!user) throw new Error('User not found')

  const apiKey =
    provider === 'claude' ? user.claudeApiKey
    : provider === 'openai' ? user.openaiApiKey
    : user.geminiApiKey

  if (!apiKey) {
    return await callZai(messages)
  }

  try {
    if (provider === 'claude') return await callClaude(apiKey, model, messages)
    if (provider === 'openai') return await callOpenAI(apiKey, model, messages)
    if (provider === 'gemini') return await callGemini(apiKey, model, messages)
  } catch (error) {
    const msg = error instanceof Error ? error.message : ''
    if (msg.includes('location is not supported') || msg.includes('quota')) {
      return await callZai(messages)
    }
    throw error
  }
  return await callZai(messages)
}

async function callZai(messages: ChatMessageForAI[]): Promise<AIResponse> {
  const ZAI = (await import('z-ai-web-dev-sdk')).default
  const zai = await ZAI.create()

  const systemMsg = messages.find((m) => m.role === 'system')
  const conv = messages.filter((m) => m.role !== 'system')

  const response = await zai.chat.completions.create({
    messages: [
      ...(systemMsg ? [{ role: 'system' as const, content: systemMsg.content }] : []),
      ...conv.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
    ],
    thinking: { type: 'disabled' },
  })

  const content = response.choices?.[0]?.message?.content || ''
  const inputTokens = response.usage?.prompt_tokens || 0
  const outputTokens = response.usage?.completion_tokens || Math.ceil(content.length / 4)
  return { content, tokens: inputTokens + outputTokens, inputTokens, outputTokens }
}

/* ---------------- OpenRouter (server-side key) ---------------- */

function getOpenRouterKey(): string | null {
  return process.env.OPENROUTER_API_KEY || null
}

function openRouterModelId(model: string): string {
  return model.replace(/^openrouter:/i, '')
}

async function callOpenRouter(model: string, messages: ChatMessageForAI[]): Promise<AIResponse> {
  const apiKey = getOpenRouterKey()
  if (!apiKey) throw new Error('OpenRouter API key not configured on server')

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://pulse.ai',
      'X-Title': 'Pulse AI',
    },
    body: JSON.stringify({
      model: openRouterModelId(model),
      messages,
      temperature: 0.7,
      max_tokens: 16000,
    }),
  })
  if (!res.ok) throw new Error(`OpenRouter error: ${res.status} ${(await res.text()).slice(0, 200)}`)
  const json = await res.json()
  return {
    content: json.choices?.[0]?.message?.content ?? '',
    tokens: json.usage?.total_tokens ?? 0,
    inputTokens: json.usage?.prompt_tokens ?? 0,
    outputTokens: json.usage?.completion_tokens ?? 0,
  }
}

async function streamOpenRouter(
  model: string,
  messages: ChatMessageForAI[],
  onChunk: (chunk: AIStreamChunk) => void,
  signal?: AbortSignal
): Promise<{ tokens: number; inputTokens: number; outputTokens: number }> {
  const apiKey = getOpenRouterKey()
  if (!apiKey) throw new Error('OpenRouter API key not configured on server')

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://pulse.ai',
      'X-Title': 'Pulse AI',
    },
    body: JSON.stringify({
      model: openRouterModelId(model),
      messages,
      stream: true,
      temperature: 0.7,
      max_tokens: 16000,
    }),
    signal,
  })
  if (!res.ok || !res.body) throw new Error(`OpenRouter stream error: ${res.status}`)

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buf = ''
  let tokens = 0, inputTokens = 0, outputTokens = 0

  while (true) {
    if (signal?.aborted) break
    const { done, value } = await reader.read()
    if (done) break
    buf += decoder.decode(value, { stream: true })
    const lines = buf.split('\n')
    buf = lines.pop() ?? ''
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed || !trimmed.startsWith('data:')) continue
      const data = trimmed.slice(5).trim()
      if (data === '[DONE]') continue
      try {
        const evt = JSON.parse(data)
        const delta = evt.choices?.[0]?.delta
        if (delta?.content) onChunk({ type: 'content', content: delta.content })
        if (evt.usage) {
          tokens = evt.usage.total_tokens ?? tokens
          inputTokens = evt.usage.prompt_tokens ?? inputTokens
          outputTokens = evt.usage.completion_tokens ?? outputTokens
        }
      } catch {}
    }
  }
  return { tokens, inputTokens, outputTokens }
}

/* ---------------- Streaming ---------------- */

export async function streamAI(
  userId: string,
  model: string,
  messages: ChatMessageForAI[],
  onChunk: (chunk: AIStreamChunk) => void,
  signal?: AbortSignal
): Promise<void> {
  // OpenRouter — real SSE streaming
  if (model.startsWith('openrouter:')) {
    try {
      const usage = await streamOpenRouter(model, messages, onChunk, signal)
      onChunk({ type: 'done', tokens: usage.tokens, inputTokens: usage.inputTokens, outputTokens: usage.outputTokens })
      return
    } catch (error) {
      onChunk({ type: 'error', error: error instanceof Error ? error.message : String(error) })
      return
    }
  }

  // Pulse AI (Z.ai) — non-streaming + simulated streaming
  if (model === 'pulse-ai' || !model) {
    try {
      const ZAI = (await import('z-ai-web-dev-sdk')).default
      const zai = await ZAI.create()
      const systemMsg = messages.find((m) => m.role === 'system')
      const conv = messages.filter((m) => m.role !== 'system')

      const response = await zai.chat.completions.create({
        messages: [
          ...(systemMsg ? [{ role: 'system' as const, content: systemMsg.content }] : []),
          ...conv.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
        ],
        stream: false,
        thinking: { type: 'enabled' },
        temperature: 0.7,
      })

      const content = response.choices?.[0]?.message?.content || ''
      const reasoning = (response.choices?.[0]?.message as Record<string, unknown>)?.reasoning_content as string || ''
      const inputTokens = response.usage?.prompt_tokens || 0
      const outputTokens = response.usage?.completion_tokens || Math.ceil(content.length / 4)
      const tokens = response.usage?.total_tokens || inputTokens + outputTokens

      if (reasoning) onChunk({ type: 'thinking', thinking: reasoning })

      // Simulate streaming by sending word-sized chunks
      const words = content.split(/(\s+)/)
      for (let i = 0; i < words.length; i++) {
        if (signal?.aborted) break
        onChunk({ type: 'content', content: words[i] })
        if (i % 3 === 0) await new Promise((r) => setTimeout(r, 20))
      }

      onChunk({ type: 'done', tokens, inputTokens, outputTokens })
      return
    } catch (error) {
      onChunk({ type: 'error', error: error instanceof Error ? error.message : String(error) })
      return
    }
  }

  // Other providers — call once, simulate streaming
  try {
    const result = await callAI(userId, model, messages)
    const text = result.content
    const chunkSize = 24
    for (let i = 0; i < text.length; i += chunkSize) {
      if (signal?.aborted) break
      onChunk({ type: 'content', content: text.slice(i, i + chunkSize) })
      await new Promise((r) => setTimeout(r, 12))
    }
    onChunk({ type: 'done', tokens: result.tokens, inputTokens: result.inputTokens, outputTokens: result.outputTokens })
  } catch (error) {
    onChunk({ type: 'error', error: error instanceof Error ? error.message : String(error) })
  }
}

/* ---------------- Claude, OpenAI, Gemini (BYOK) ---------------- */

async function callClaude(apiKey: string, model: string, messages: ChatMessageForAI[]): Promise<AIResponse> {
  const modelMap: Record<string, string> = {
    'claude-opus-4-8': 'claude-3-5-sonnet-20241022',
    'claude-opus-4-7': 'claude-3-5-sonnet-20241022',
    'claude-sonnet-4-6': 'claude-3-5-haiku-20241022',
  }
  const actualModel = modelMap[model] || 'claude-3-5-sonnet-20241022'
  const systemMsg = messages.find((m) => m.role === 'system')
  const conv = messages.filter((m) => m.role !== 'system')

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: actualModel, max_tokens: 8192, system: systemMsg?.content || '', messages: conv.map((m) => ({ role: m.role, content: m.content })) }),
  })
  if (!res.ok) throw new Error((await res.json().catch(() => ({})))?.error?.message || `Claude API error (${res.status})`)
  const data = await res.json()
  const content = data?.content?.map((c: { text: string }) => c.text).join('') || ''
  const inputTokens = data?.usage?.input_tokens || 0
  const outputTokens = data?.usage?.output_tokens || Math.ceil(content.length / 4)
  return { content, tokens: inputTokens + outputTokens, inputTokens, outputTokens }
}

async function callOpenAI(apiKey: string, model: string, messages: ChatMessageForAI[]): Promise<AIResponse> {
  const modelMap: Record<string, string> = { 'chatgpt-5-5': 'gpt-4o', 'chatgpt-5': 'gpt-4o-mini' }
  const actualModel = modelMap[model] || 'gpt-4o'
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model: actualModel, messages, max_tokens: 8192 }),
  })
  if (!res.ok) throw new Error((await res.json().catch(() => ({})))?.error?.message || `OpenAI API error (${res.status})`)
  const data = await res.json()
  const content = data?.choices?.[0]?.message?.content || ''
  const inputTokens = data?.usage?.prompt_tokens || 0
  const outputTokens = data?.usage?.completion_tokens || Math.ceil(content.length / 4)
  return { content, tokens: inputTokens + outputTokens, inputTokens, outputTokens }
}

async function callGemini(apiKey: string, model: string, messages: ChatMessageForAI[]): Promise<AIResponse> {
  const modelMap: Record<string, string> = {
    'gemini-2.5-flash': 'gemini-2.5-flash-preview-05-20',
    'gemini-2.5-pro': 'gemini-2.5-pro-preview-05-06',
    'gemini-2.0-flash': 'gemini-2.0-flash',
    'gemini-2.0-flash-lite': 'gemini-2.0-flash-lite',
  }
  const actualModel = modelMap[model] || 'gemini-2.0-flash'
  const systemMsg = messages.find((m) => m.role === 'system')
  const conv = messages.filter((m) => m.role !== 'system')
  const contents = conv.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }))
  const body: Record<string, unknown> = { contents, generationConfig: { temperature: 0.7, maxOutputTokens: 8192 } }
  if (systemMsg) body.systemInstruction = { parts: [{ text: systemMsg.content }] }

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${actualModel}:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error((await res.json().catch(() => ({})))?.error?.message || `Gemini API error (${res.status})`)
  const data = await res.json()
  const content = data?.candidates?.[0]?.content?.parts?.map((p: { text: string }) => p.text).join('') || ''
  const inputTokens = data?.usageMetadata?.promptTokenCount || 0
  const outputTokens = data?.usageMetadata?.candidatesTokenCount || Math.ceil(content.length / 4)
  return { content, tokens: inputTokens + outputTokens, inputTokens, outputTokens }
}
