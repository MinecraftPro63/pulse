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

/**
 * Get the system prompt for a user — includes their nickname + website style instructions.
 */
export async function getSystemPrompt(userId: string): Promise<string> {
  const user = await getFullUser(userId)
  const nickname = user?.nickname || user?.firstName || 'there'
  const customPrompt = user?.systemPrompt || ''

  const basePrompt = `You are Pulse.ai, an intelligent AI workspace assistant. You help users build websites, write code, and answer questions.

The user's name is ${user?.firstName || ''} ${user?.lastName || ''}. Call them "${nickname}".

When generating websites, use this style:
- Dark theme (black background #0a0a0f, white text #f4f4f5)
- Minimal, clean design with lots of whitespace
- Inter font family
- Rounded corners (8-16px border radius)
- Subtle borders (rgba(255,255,255,0.08))
- No purple or colored accents — pure black and white
- Responsive, mobile-first layouts
- Framer Motion for animations
- Include realistic content, not lorem ipsum

When writing code, always use proper syntax highlighting and include comments.
Be concise but thorough. Use markdown formatting in responses.`

  if (customPrompt) {
    return `${basePrompt}\n\nAdditional instructions from the user:\n${customPrompt}`
  }
  return basePrompt
}

/**
 * Call the AI. Uses Z.ai's built-in LLM by default (works everywhere, no API key needed).
 * If the user has their own API key for the selected model, uses that instead.
 */
export async function callAI(
  userId: string,
  model: string,
  messages: ChatMessageForAI[]
): Promise<AIResponse> {
  const user = await getFullUser(userId)
  if (!user) throw new Error('User not found')

  // "pulse-ai" uses Z.ai's built-in LLM (free, works everywhere, no API key needed)
  if (model === 'pulse-ai') {
    return await callZai(messages)
  }

  // Check if user has their own API key for the selected model
  const hasOwnKey =
    (model.startsWith('claude') && user.claudeApiKey) ||
    (model.startsWith('chatgpt') && user.openaiApiKey) ||
    (model.startsWith('gemini') && user.geminiApiKey)

  if (hasOwnKey) {
    // Try the user's own key first
    try {
      if (model.startsWith('claude')) {
        return await callClaude(user.claudeApiKey, model, messages)
      }
      if (model.startsWith('chatgpt')) {
        return await callOpenAI(user.openaiApiKey, model, messages)
      }
      if (model.startsWith('gemini')) {
        return await callGemini(user.geminiApiKey, model, messages)
      }
    } catch (error) {
      // If it's a regional restriction or quota error, fall back to Z.ai
      const msg = error instanceof Error ? error.message : ''
      if (msg.includes('location is not supported') || msg.includes('quota')) {
        console.log('[AI] User API key failed, falling back to Z.ai:', msg.slice(0, 100))
        return await callZai(messages)
      }
      throw error
    }
  }

  // Default: use Z.ai's built-in LLM (no API key needed, works everywhere)
  return await callZai(messages)
}

/**
 * Call Z.ai's built-in LLM using the z-ai-web-dev-sdk.
 * This works everywhere — no regional restrictions, no API key needed.
 */
async function callZai(messages: ChatMessageForAI[]): Promise<AIResponse> {
  // Dynamic import to avoid issues if the SDK isn't loaded yet
  const ZAI = (await import('z-ai-web-dev-sdk')).default

  const zai = await ZAI.create()

  // Convert messages to the format z-ai expects
  // The SDK accepts standard chat completion format
  const systemMsg = messages.find((m) => m.role === 'system')
  const conversationMessages = messages.filter((m) => m.role !== 'system')

  const response = await zai.chat.completions.create({
    messages: [
      ...(systemMsg ? [{ role: 'system' as const, content: systemMsg.content }] : []),
      ...conversationMessages.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    ],
    thinking: { type: 'disabled' },
  })

  const content = response.choices?.[0]?.message?.content || ''
  const inputTokens = response.usage?.prompt_tokens || 0
  const outputTokens = response.usage?.completion_tokens || Math.ceil(content.length / 4)
  const tokens = inputTokens + outputTokens

  return { content, tokens, inputTokens, outputTokens }
}

/**
 * Call Google Gemini API.
 */
async function callGemini(
  apiKey: string | null,
  model: string,
  messages: ChatMessageForAI[]
): Promise<AIResponse> {
  if (!apiKey) {
    throw new Error('No Gemini API key set. Add one in Settings → AI Models.')
  }

  const modelMap: Record<string, string> = {
    'gemini-2.5-flash': 'gemini-2.5-flash-preview-05-20',
    'gemini-2.5-pro': 'gemini-2.5-pro-preview-05-06',
    'gemini-2.0-flash': 'gemini-2.0-flash',
    'gemini-2.0-flash-lite': 'gemini-2.0-flash-lite',
  }
  const actualModel = modelMap[model] || 'gemini-2.0-flash'

  const systemMsg = messages.find((m) => m.role === 'system')
  const conversationMessages = messages.filter((m) => m.role !== 'system')

  const contents = conversationMessages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }))

  const body: Record<string, unknown> = {
    contents,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 8192,
    },
  }

  if (systemMsg) {
    body.systemInstruction = {
      parts: [{ text: systemMsg.content }],
    }
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${actualModel}:generateContent?key=${apiKey}`

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    const msg = err?.error?.message || `Gemini API error (${response.status})`
    throw new Error(msg)
  }

  const data = await response.json()
  const content = data?.candidates?.[0]?.content?.parts?.map((p: { text: string }) => p.text).join('') || ''
  const inputTokens = data?.usageMetadata?.promptTokenCount || 0
  const outputTokens = data?.usageMetadata?.candidatesTokenCount || Math.ceil(content.length / 4)
  const tokens = inputTokens + outputTokens

  return { content, tokens, inputTokens, outputTokens }
}

/**
 * Call Anthropic Claude API.
 */
async function callClaude(
  apiKey: string | null,
  model: string,
  messages: ChatMessageForAI[]
): Promise<AIResponse> {
  if (!apiKey) {
    throw new Error('No Claude API key set. Add one in Settings → AI Models.')
  }

  const modelMap: Record<string, string> = {
    'claude-opus-4-8': 'claude-3-5-sonnet-20241022',
    'claude-opus-4-7': 'claude-3-5-sonnet-20241022',
    'claude-sonnet-4-6': 'claude-3-5-haiku-20241022',
  }
  const actualModel = modelMap[model] || 'claude-3-5-sonnet-20241022'

  const systemMsg = messages.find((m) => m.role === 'system')
  const conversationMessages = messages.filter((m) => m.role !== 'system')

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: actualModel,
      max_tokens: 8192,
      system: systemMsg?.content || '',
      messages: conversationMessages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err?.error?.message || `Claude API error (${response.status})`)
  }

  const data = await response.json()
  const content = data?.content?.map((c: { text: string }) => c.text).join('') || ''
  const inputTokens = data?.usage?.input_tokens || 0
  const outputTokens = data?.usage?.output_tokens || Math.ceil(content.length / 4)
  const tokens = inputTokens + outputTokens

  return { content, tokens, inputTokens, outputTokens }
}

/**
 * Call OpenAI ChatGPT API.
 */
async function callOpenAI(
  apiKey: string | null,
  model: string,
  messages: ChatMessageForAI[]
): Promise<AIResponse> {
  if (!apiKey) {
    throw new Error('No OpenAI API key set. Add one in Settings → AI Models.')
  }

  const modelMap: Record<string, string> = {
    'chatgpt-5-5': 'gpt-4o',
    'chatgpt-5': 'gpt-4o-mini',
  }
  const actualModel = modelMap[model] || 'gpt-4o'

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: actualModel,
      messages,
      max_tokens: 8192,
    }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err?.error?.message || `OpenAI API error (${response.status})`)
  }

  const data = await response.json()
  const content = data?.choices?.[0]?.message?.content || ''
  const inputTokens = data?.usage?.prompt_tokens || 0
  const outputTokens = data?.usage?.completion_tokens || Math.ceil(content.length / 4)
  const tokens = inputTokens + outputTokens

  return { content, tokens, inputTokens, outputTokens }
}
