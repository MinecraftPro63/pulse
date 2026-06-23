import { getFullUser } from '@/lib/auth'

export interface ChatMessageForAI {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface AIResponse {
  content: string
  tokens: number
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
 * Call the appropriate AI provider based on the model selected.
 * Uses the user's stored API keys.
 */
export async function callAI(
  userId: string,
  model: string,
  messages: ChatMessageForAI[]
): Promise<AIResponse> {
  const user = await getFullUser(userId)
  if (!user) throw new Error('User not found')

  // Determine provider from model name
  if (model.startsWith('claude')) {
    return callClaude(user.claudeApiKey, model, messages)
  }
  if (model.startsWith('chatgpt') || model.startsWith('gpt')) {
    return callOpenAI(user.openaiApiKey, model, messages)
  }
  if (model.startsWith('gemini')) {
    return callGemini(user.geminiApiKey, model, messages)
  }

  // Default to Gemini
  return callGemini(user.geminiApiKey, 'gemini-2.0-flash', messages)
}

/**
 * Call Google Gemini API.
 * Docs: https://ai.google.dev/gemini-api/docs/text-generation
 */
async function callGemini(
  apiKey: string | null,
  model: string,
  messages: ChatMessageForAI[]
): Promise<AIResponse> {
  if (!apiKey) {
    throw new Error('No Gemini API key set. Add one in Settings → AI Models.')
  }

  // Map display model names to actual Gemini model IDs
  const modelMap: Record<string, string> = {
    'gemini-2.5-flash': 'gemini-2.5-flash',
    'gemini-2.5-pro': 'gemini-2.5-pro',
    'gemini-2.0-flash': 'gemini-2.0-flash',
    'gemini-1.5-pro': 'gemini-1.5-pro',
    'gemini-1.5-flash': 'gemini-1.5-flash',
    'gemini-1.5-flash-8b': 'gemini-1.5-flash-8b',
  }
  const actualModel = modelMap[model] || 'gemini-2.0-flash'

  // Extract system prompt (Gemini handles it separately)
  const systemMsg = messages.find((m) => m.role === 'system')
  const conversationMessages = messages.filter((m) => m.role !== 'system')

  // Build Gemini "contents" format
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
  const tokens = data?.usageMetadata?.totalTokenCount || Math.ceil(content.length / 4)

  return { content, tokens }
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
  const tokens = data?.usage?.input_tokens + (data?.usage?.output_tokens || 0) || Math.ceil(content.length / 4)

  return { content, tokens }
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
  const tokens = data?.usage?.total_tokens || Math.ceil(content.length / 4)

  return { content, tokens }
}
