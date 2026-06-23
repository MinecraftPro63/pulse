'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Paperclip, Send, Sparkles, Globe, FileUp, Code2, ChevronDown, Zap, FileText, FilePlus, FileEdit, FileX, Check, ListTodo, CheckCircle2, Circle, Brain, ExternalLink, Square } from 'lucide-react'
import { CHAT_MESSAGES, type ChatMessage, type TodoItem, type ActivityFile, type Attachment, type FileActivity } from '@/lib/constants'
import { CodePreviewPanel } from '@/components/dashboard/code-preview-panel'
import { cn } from '@/lib/utils'

interface ChatViewProps {
  activeThread: string
  selectedModelId?: string
  onChatCreated?: (chatId: string) => void
}

export function ChatView({ activeThread, selectedModelId, onChatCreated }: ChatViewProps) {
  const [input, setInput] = React.useState('')
  const [typing, setTyping] = React.useState(false)
  const [waitingForAI, setWaitingForAI] = React.useState(false)
  const [progressSteps, setProgressSteps] = React.useState<{ text: string; done: boolean }[]>([])
  const abortControllerRef = React.useRef<AbortController | null>(null)
  const [localMessages, setLocalMessages] = React.useState<ChatMessage[]>([])
  const [loadingMessages, setLoadingMessages] = React.useState(true)
  const [selectedFile, setSelectedFile] = React.useState<ActivityFile | null>(null)
  const [attachments, setAttachments] = React.useState<Attachment[]>([])
  const [uploading, setUploading] = React.useState(false)
  const [lightboxUrl, setLightboxUrl] = React.useState<string | null>(null)
  const [dragOver, setDragOver] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const messagesEndRef = React.useRef<HTMLDivElement>(null)
  const dragCounter = React.useRef(0)

  // Fetch messages from DB when the thread changes
  React.useEffect(() => {
    if (!activeThread) {
      setLocalMessages([])
      setLoadingMessages(false)
      return
    }
    setLoadingMessages(true)
    fetch(`/api/chats/${activeThread}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.chat?.messages) {
          setLocalMessages(
            data.chat.messages.map((m: Record<string, unknown>) => ({
              id: m.id as string,
              role: m.role as 'user' | 'assistant',
              content: m.content as string,
              timestamp: new Date(m.createdAt as string).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              }),
              tokens: m.tokens as number | undefined,
              inputTokens: m.inputTokens as number | undefined,
              outputTokens: m.outputTokens as number | undefined,
              thoughtProcess: m.thoughtProcess as string | undefined,
              fileActivity: m.fileActivity as FileActivity | undefined,
              todos: m.todos as TodoItem[] | undefined,
              citations: m.citations as { label: string; ref: string }[] | undefined,
              attachments: m.attachments as Attachment[] | undefined,
            }))
          )
        } else {
          setLocalMessages([])
        }
      })
      .catch(() => setLocalMessages([]))
      .finally(() => setLoadingMessages(false))
  }, [activeThread])

  /**
   * Select a file — stores it locally (with a preview URL) but does NOT upload yet.
   * Upload happens only when the message is sent. Pressing × removes it with no
   * orphaned files left in R2.
   */
  const handleFileSelect = (file: File) => {
    const isImage = file.type.startsWith('image/') || /\.(jpg|jpeg|png|gif|webp|svg|bmp|tiff)$/i.test(file.name)
    const localUrl = isImage ? URL.createObjectURL(file) : undefined
    setAttachments((prev) => [
      ...prev,
      {
        name: file.name,
        section: 'chats',
        folder: isImage ? 'images' : 'files',
        mimeType: file.type || 'application/octet-stream',
        size: file.size,
        localUrl,
        file,
      },
    ])
  }

  /**
   * Upload a single attachment to R2. Called from send() before the message is created.
   */
  const uploadAttachment = async (att: Attachment): Promise<Attachment> => {
    if (!att.file) return att // already uploaded (shouldn't happen for new attachments)
    const formData = new FormData()
    formData.append('file', att.file)
    formData.append('section', 'chats')
    const response = await fetch('/api/upload', { method: 'POST', body: formData })
    if (!response.ok) {
      const err = await response.json().catch(() => ({ error: 'Upload failed' }))
      throw new Error(err.error || `Upload failed for ${att.name}`)
    }
    const result = await response.json()
    // Revoke the local URL — we have the real one now
    if (att.localUrl) URL.revokeObjectURL(att.localUrl)
    return {
      name: result.name,
      r2Key: result.key,
      section: result.section,
      folder: result.folder,
      mimeType: result.mimeType,
      publicUrl: result.publicUrl,
      size: result.size,
    }
  }

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [localMessages, typing])

  // Stop the AI generation mid-response
  const stopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    setWaitingForAI(false)
    setTyping(false)
    setProgressSteps([])
  }

  // Fake progress steps that show while the AI is "thinking"
  const PROGRESS_STEPS = [
    'Analyzing your request',
    'Checking knowledge base',
    'Planning the approach',
    'Generating response',
    'Finalizing output',
  ]

  const startProgressSimulation = () => {
    setProgressSteps([])
    let stepIndex = 0
    const interval = setInterval(() => {
      if (stepIndex >= PROGRESS_STEPS.length) {
        clearInterval(interval)
        return
      }
      setProgressSteps((prev) => [
        ...prev.map((s) => ({ ...s, done: true })),
        { text: PROGRESS_STEPS[stepIndex], done: false },
      ])
      stepIndex++
    }, 800) // 800ms per step
    return interval
  }

  const send = async () => {
    if (!input.trim() && attachments.length === 0) return
    if (waitingForAI) return // Prevent double-sending while AI is responding
    const text = input
    const pending = attachments
    setInput('')
    setAttachments([])
    setWaitingForAI(true)

    // Upload any pending attachments to R2 (only happens now — not when selected)
    let uploadedAttachments: Attachment[] | undefined
    if (pending.length > 0) {
      setUploading(true)
      try {
        uploadedAttachments = await Promise.all(pending.map(uploadAttachment))
      } catch (error) {
        setUploading(false)
        console.error('[upload] failed:', error)
        alert(error instanceof Error ? error.message : 'Upload failed')
        // Restore the attachments so the user can try again
        setAttachments(pending)
        setInput(text)
        return
      }
      setUploading(false)
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      tokens: Math.max(8, Math.round((text.trim() || '').split(/\s+/).length * 1.4)),
      inputTokens: Math.max(8, Math.round((text.trim() || '').split(/\s+/).length * 1.4)),
      attachments: uploadedAttachments,
    }
    setLocalMessages((m) => [...m, userMsg])
    setTyping(true)

    // Persist the user message to the database.
    // If there's no activeThread, lazy-create the chat first (title from first message).
    const persistUserMessage = async (chatId: string) => {
      await fetch(`/api/chats/${chatId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: 'user',
          content: text,
          tokens: userMsg.tokens,
          attachments: uploadedAttachments,
        }),
      }).catch((e) => console.error('[save user msg] failed:', e))
    }

    let chatId = activeThread
    if (!chatId) {
      // Lazy-create: make the chat with the first message as the title
      const title = text.slice(0, 50) + (text.length > 50 ? '…' : '')
      try {
        const createRes = await fetch('/api/chats', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title }),
        })
        if (createRes.ok) {
          const data = await createRes.json()
          chatId = data.chat.id
          // Notify the parent so the sidebar + browse view update
          if (onChatCreated) onChatCreated(chatId)
        }
      } catch (e) {
        console.error('[create chat] failed:', e)
      }
    }
    const finalChatId = chatId
    if (finalChatId) {
      await persistUserMessage(finalChatId)
    }

    // Start fake progress simulation while AI is thinking
    const progressInterval = startProgressSimulation()
    abortControllerRef.current = new AbortController()

    // Stream the AI response live
    try {
      const aiResponse = await fetch(`/api/chats/${finalChatId}/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: selectedModelId || 'pulse-ai' }),
        signal: abortControllerRef.current.signal,
      })

      if (!aiResponse.ok) {
        const err = await aiResponse.json().catch(() => ({ error: 'AI call failed' }))
        throw new Error(err.error || 'AI call failed')
      }

      // Clear progress steps once we start getting data
      clearInterval(progressInterval)
      setProgressSteps([])

      // Create a placeholder AI message that we'll update as chunks arrive
      const aiMsgId = `a-${Date.now()}`
      let fullContent = ''
      let thinkingContent = ''
      let totalTokens = 0
      let inputTokens = 0
      let outputTokens = 0

      // Add empty AI message to start showing it
      setLocalMessages((m) => [...m, {
        id: aiMsgId,
        role: 'assistant',
        content: '',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        tokens: 0,
        thoughtProcess: '',
      }])

      // Read the SSE stream
      const reader = aiResponse.body?.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n\n')
          buffer = lines.pop() || ''

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue
            try {
              const data = JSON.parse(line.slice(6))

              if (data.type === 'thinking') {
                thinkingContent += data.content
                setLocalMessages((m) => m.map((msg) =>
                  msg.id === aiMsgId
                    ? { ...msg, thoughtProcess: thinkingContent }
                    : msg
                ))
              } else if (data.type === 'content') {
                fullContent += data.content
                // Strip code blocks for display, parse them as files
                const fileActivity = parseCodeBlocks(fullContent)
                const displayContent = fileActivity
                  ? fullContent.replace(/```(\w+)?\n[\s\S]*?```/g, '').replace(/\n{3,}/g, '\n\n').trim()
                  : fullContent
                setLocalMessages((m) => m.map((msg) =>
                  msg.id === aiMsgId
                    ? { ...msg, content: displayContent, fileActivity: fileActivity ?? undefined }
                    : msg
                ))
              } else if (data.type === 'done') {
                totalTokens = data.tokens
                inputTokens = data.inputTokens
                outputTokens = data.outputTokens
                setLocalMessages((m) => m.map((msg) =>
                  msg.id === aiMsgId
                    ? { ...msg, tokens: totalTokens, inputTokens, outputTokens }
                    : msg
                ))
                // Update the user message's token count with real input tokens
                setLocalMessages((m) => m.map((msg) =>
                  msg.id === userMsg.id
                    ? { ...msg, inputTokens: inputTokens || msg.inputTokens }
                    : msg
                ))
              } else if (data.type === 'error') {
                throw new Error(data.error)
              }
            } catch {
              // skip unparseable lines
            }
          }
        }
      }

      setTyping(false)
      setWaitingForAI(false)

      // Parse final file activity
      const fileActivity = parseCodeBlocks(fullContent)
      const finalDisplayContent = fileActivity
        ? fullContent.replace(/```(\w+)?\n[\s\S]*?```/g, '').replace(/\n{3,}/g, '\n\n').trim()
        : fullContent

      // Persist the AI message to the database (store full content)
      if (finalChatId) {
        fetch(`/api/chats/${finalChatId}/messages`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            role: 'assistant',
            content: fullContent,
            tokens: totalTokens,
            inputTokens,
            outputTokens,
            thoughtProcess: thinkingContent || undefined,
            fileActivity: fileActivity ?? undefined,
          }),
        }).catch((e) => console.error('[save ai msg] failed:', e))
      }
    } catch (error) {
      clearInterval(progressInterval)
      setProgressSteps([])
      setTyping(false)
      setWaitingForAI(false)
      // If aborted by user, don't show an error
      if (error instanceof Error && error.name === 'AbortError') {
        return
      }
      const errMsg = error instanceof Error ? error.message : 'AI call failed'
      const isNoKey = errMsg.toLowerCase().includes('no gemini api key') ||
                       errMsg.toLowerCase().includes('no claude api key') ||
                       errMsg.toLowerCase().includes('no openai api key')
      const helpText = isNoKey
        ? 'Add your API key in Settings → AI Models.'
        : 'Your API key is working but the request failed. If this is a quota error, wait a bit and try again, or enable billing on your AI provider account.'
      const errorMsg: ChatMessage = {
        id: `e-${Date.now()}`,
        role: 'assistant',
        content: `⚠️ **Error:** ${errMsg}\n\n${helpText}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        tokens: 0,
      }
      setLocalMessages((m) => [...m, errorMsg])
    }
  }

  return (
    <div
      className="relative flex h-full flex-col overflow-hidden"
      onDragEnter={(e) => {
        e.preventDefault()
        e.stopPropagation()
        dragCounter.current += 1
        if (e.dataTransfer.types.includes('Files')) setDragOver(true)
      }}
      onDragLeave={(e) => {
        e.preventDefault()
        e.stopPropagation()
        dragCounter.current -= 1
        if (dragCounter.current <= 0) {
          dragCounter.current = 0
          setDragOver(false)
        }
      }}
      onDragOver={(e) => {
        e.preventDefault()
        e.stopPropagation()
      }}
      onDrop={(e) => {
        e.preventDefault()
        e.stopPropagation()
        dragCounter.current = 0
        setDragOver(false)
        const files = Array.from(e.dataTransfer.files ?? [])
        files.forEach(handleFileSelect)
      }}
    >
      {/* Chat content area — full width (header removed, model selector is now in Topbar) */}
      <div className="flex-1 overflow-y-auto">
        {loadingMessages ? (
          <div className="grid h-full place-items-center">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="h-2 w-2 animate-pulse rounded-full bg-foreground" />
              Loading chat…
            </div>
          </div>
        ) : localMessages.length === 0 ? (
          <Greeting />
        ) : (
          <div className="mx-auto max-w-3xl px-6 py-8">
            {localMessages.map((msg, i) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                isLast={i === localMessages.length - 1}
                onSelectFile={setSelectedFile}
                onImageClick={setLightboxUrl}
              />
            ))}
            {typing && <TypingIndicator progressSteps={progressSteps} />}
            <div ref={messagesEndRef} className="h-4" />
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-border/60 p-4">
        <div className="mx-auto max-w-3xl">
          {/* Hidden file input for the paperclip button */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              const files = Array.from(e.target.files ?? [])
              files.forEach(handleFileSelect)
              // Reset so the same file can be re-selected later
              if (fileInputRef.current) fileInputRef.current.value = ''
            }}
          />
          <div className="rounded-2xl border border-border/60 bg-card/60 p-2 backdrop-blur-sm">
            {/* Attachment chips — image thumbnails + file chips */}
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 border-b border-border/40 px-1 pb-2 mb-2">
                {attachments.map((att, i) => {
                  const isImage = att.folder === 'images' || att.mimeType.startsWith('image/')
                  const imgUrl = att.publicUrl ?? att.localUrl
                  if (isImage && imgUrl) {
                    return (
                      <div
                        key={i}
                        className="group relative overflow-hidden rounded-lg border border-border/40 bg-background/60"
                      >
                        <img
                          src={imgUrl}
                          alt={att.name}
                          className="h-16 w-16 object-cover"
                          loading="lazy"
                        />
                        <button
                          onClick={() => setAttachments((prev) => prev.filter((_, j) => j !== i))}
                          className="absolute right-0.5 top-0.5 grid h-4 w-4 place-items-center rounded-full bg-background/80 text-foreground opacity-0 transition-opacity group-hover:opacity-100"
                          aria-label="Remove attachment"
                        >
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                            <path d="M18 6L6 18M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    )
                  }
                  return (
                    <span
                      key={i}
                      className="flex items-center gap-1.5 rounded-md bg-accent px-2 py-1 text-[11px] text-foreground/80"
                    >
                      <FileText className="h-3 w-3" />
                      <span className="max-w-[160px] truncate">{att.name}</span>
                      <span className="text-[9px] uppercase text-muted-foreground">{att.section}</span>
                      <button
                        onClick={() => setAttachments((prev) => prev.filter((_, j) => j !== i))}
                        className="ml-0.5 text-muted-foreground hover:text-foreground"
                        aria-label="Remove attachment"
                      >
                        ×
                      </button>
                    </span>
                  )
                })}
              </div>
            )}
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  send()
                }
              }}
              rows={1}
              placeholder="Ask anything, or describe what to build…"
              className="max-h-32 w-full resize-none bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground"
            />
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-1">
                {/* Paperclip — wired to upload */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-50"
                  aria-label="Attach file"
                  title="Attach file (uploads to R2)"
                >
                  <Paperclip className="h-4 w-4" />
                </button>
                {[Globe, Code2, FileUp].map((Icon, i) => (
                  <button
                    key={i}
                    className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    aria-label="Action"
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                ))}
                <button className="flex items-center gap-1 rounded-md border border-border/60 bg-background/60 px-2 py-1 text-[10px] text-muted-foreground hover:bg-accent">
                  <Sparkles className="h-3 w-3" />
                  Writing style
                </button>
              </div>
              {/* Stop button — shown while AI is generating */}
              {waitingForAI ? (
                <button
                  onClick={stopGeneration}
                  className="grid h-8 w-8 place-items-center rounded-lg border border-foreground/30 text-foreground transition-colors hover:bg-accent"
                  aria-label="Stop generation"
                  title="Stop"
                >
                  <Square className="h-3 w-3 fill-current" />
                </button>
              ) : (
                <button
                  onClick={send}
                  disabled={!input.trim() && attachments.length === 0}
                  className="grid h-8 w-8 place-items-center rounded-lg bg-foreground text-background shadow-lg transition-all hover:opacity-90 disabled:opacity-40 disabled:shadow-none"
                  aria-label="Send"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
          <p className="mt-2 text-center text-[10px] text-muted-foreground">
            Pulse can cite your knowledge base, generate files, and trigger multi-agent
            workflows. Press <kbd className="rounded border border-border bg-card px-1">Enter</kbd> to send.
          </p>
        </div>
      </div>

      {/* Code preview panel — slides in from the right when a file is clicked */}
      <CodePreviewPanel file={selectedFile} onClose={() => setSelectedFile(null)} />

      {/* Image lightbox — click any image attachment to view fullscreen */}
      <ImageLightbox src={lightboxUrl} onClose={() => setLightboxUrl(null)} />

      {/* Drag-and-drop overlay */}
      <AnimatePresence>
        {dragOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
          >
            <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-foreground/40 bg-card/60 px-12 py-10">
              <FileUp className="h-10 w-10 text-foreground" />
              <div className="text-base font-semibold text-foreground">Drop files to upload</div>
              <div className="text-xs text-muted-foreground">Images, code, PDFs, zips — max 10 MB each</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Uploading indicator — small inline pill at top of chat, doesn't block */}
      <AnimatePresence>
        {uploading && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none absolute right-4 top-4 z-40 flex items-center gap-2 rounded-full bg-card/80 px-3 py-1.5 text-[11px] text-muted-foreground shadow-lg backdrop-blur-sm"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-foreground" />
            <span>Uploading to R2…</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Fullscreen image viewer — click backdrop, X, or press Esc to close */
function ImageLightbox({ src, onClose }: { src: string | null; onClose: () => void }) {
  React.useEffect(() => {
    if (!src) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    // Lock body scroll while open
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', handler)
      document.body.style.overflow = ''
    }
  }, [src, onClose])

  return (
    <AnimatePresence>
      {src && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-background/95 p-8 backdrop-blur-md"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-card/60 text-foreground backdrop-blur-sm transition-colors hover:bg-card"
            aria-label="Close"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>

          {/* Image */}
          <motion.img
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            src={src}
            alt="Preview"
            onClick={(e) => e.stopPropagation()}
            className="max-h-full max-w-full rounded-lg object-contain shadow-2xl"
          />

          {/* Hint */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-card/60 px-3 py-1 text-[11px] text-muted-foreground backdrop-blur-sm">
            Click anywhere or press Esc to close
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Greeting() {
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="flex h-full flex-col items-center justify-center p-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
        className="relative"
      >
        <div
          className="h-20 w-20 rounded-full"
          style={{
            background:
              'radial-gradient(circle at 30% 30%, oklch(0.95 0 0), oklch(0.7 0 0) 70%, oklch(0.35 0 0) 100%)',
            boxShadow: '0 0 60px -10px color-mix(in oklch, var(--foreground) 30%, transparent)',
          }}
        />
      </motion.div>
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mt-6 text-2xl font-semibold"
      >
        {greeting}, <span className="text-gradient-pulse">Pulse Admin</span>
      </motion.h2>
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-2 text-sm text-muted-foreground"
      >
        What&apos;s on your mind today?
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-8 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2"
      >
        {[
          { icon: Code2, title: 'Scaffold a Next.js page', desc: 'Generate a marketing page with hero + features.' },
          { icon: FileUp, title: 'Analyze a document', desc: 'Upload a PDF and ask anything about it.' },
          { icon: Globe, title: 'Build a website', desc: 'Describe it. Pulse ships the code.' },
          { icon: Sparkles, title: 'Brainstorm with agents', desc: 'Spawn a multi-agent workflow on any goal.' },
        ].map(({ icon: Icon, title, desc }) => (
          <button
            key={title}
            className="group flex items-start gap-3 rounded-xl border border-border/60 bg-card/40 p-3 text-left transition-all hover:border-foreground/20 hover:bg-card"
          >
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-accent text-foreground">
              <Icon className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-medium">{title}</div>
              <div className="text-xs text-muted-foreground">{desc}</div>
            </div>
          </button>
        ))}
      </motion.div>
    </div>
  )
}

function MessageBubble({
  message,
  isLast,
  onSelectFile,
  onImageClick,
}: {
  message: ChatMessage
  isLast: boolean
  onSelectFile: (file: ActivityFile) => void
  onImageClick: (url: string) => void
}) {
  const isUser = message.role === 'user'

  if (isUser) {
    // User message: bubble using bg-accent (same as pinned/selected chat color),
    // right-aligned, with token count below
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-8 flex flex-col items-end"
      >
        <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-accent px-4 py-2.5 text-sm leading-relaxed text-foreground">
          {renderContent(message.content)}
          {/* Attachments — image thumbnails + file chips */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2 border-t border-border/40 pt-2">
              {message.attachments.map((att, i) => {
                const isImage = att.folder === 'images' || att.mimeType.startsWith('image/')
                if (isImage && att.publicUrl) {
                  return (
                    <button
                      key={i}
                      onClick={() => onImageClick(att.publicUrl!)}
                      className="group relative overflow-hidden rounded-lg border border-border/40 bg-background/60 transition-all hover:border-foreground/30"
                      title={`Click to view ${att.name}`}
                    >
                      <img
                        src={att.publicUrl}
                        alt={att.name}
                        className="h-32 w-32 object-cover transition-transform group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/90 to-transparent px-2 py-1.5 text-left">
                        <div className="truncate text-[10px] font-medium text-foreground">{att.name}</div>
                      </div>
                    </button>
                  )
                }
                // Non-image: clickable chip
                const Wrapper = att.publicUrl ? 'a' : 'div'
                return (
                  <Wrapper
                    key={i}
                    {...(att.publicUrl ? { href: att.publicUrl, target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="flex items-center gap-1.5 rounded-md bg-background/60 px-2 py-1 text-[11px] text-foreground/80 transition-colors hover:bg-background/80 hover:text-foreground"
                  >
                    <FileText className="h-3 w-3" />
                    <span className="max-w-[140px] truncate">{att.name}</span>
                    <span className="text-[9px] uppercase text-muted-foreground">{att.section}</span>
                    {att.publicUrl && <ExternalLink className="h-2.5 w-2.5 opacity-60" />}
                  </Wrapper>
                )
              })}
            </div>
          )}
        </div>
        <MessageMeta message={message} align="right" />
      </motion.div>
    )
  }

  // AI message: no avatar, no name, no box — plain text on background, left-aligned
  // Structure (top to bottom): Thought Process → Todos → text → File activity → Sources
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mb-8"
    >
      {/* Thought Process — collapsible, at top */}
      {message.thoughtProcess && (
        <ThoughtProcessRow thought={message.thoughtProcess} />
      )}

      {/* Todos — above the message text */}
      {message.todos && <TodosRow todos={message.todos} />}

      {/* AI message text — plain, no box */}
      <div className="max-w-[90%] text-sm leading-relaxed text-foreground/95">
        {renderContent(message.content)}
      </div>

      {/* File activity — below the message text */}
      {message.fileActivity && (
        <FileActivityRow activity={message.fileActivity} onSelectFile={onSelectFile} />
      )}

      {/* Citations — clickable links */}
      {message.citations && message.citations.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] text-muted-foreground">Sources:</span>
          {message.citations.map((c, i) => (
            <a
              key={i}
              href={c.ref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[10px] font-medium text-foreground/80 transition-colors hover:bg-accent/80 hover:text-foreground"
            >
              {c.label}
              <ExternalLink className="h-2.5 w-2.5 opacity-60" />
            </a>
          ))}
        </div>
      )}

      <MessageMeta message={message} align="left" />
    </motion.div>
  )
}

/** Render markdown-lite content: bold **text**, code `text`, and newlines */
function renderContent(content: string) {
  const lines = content.split('\n')
  return lines.map((line, lineIdx) => (
    <React.Fragment key={lineIdx}>
      {parseInline(line)}
      {lineIdx < lines.length - 1 && <br />}
    </React.Fragment>
  ))
}

function parseInline(text: string) {
  // Split by **bold** and `code` patterns
  const parts: React.ReactNode[] = []
  const regex = /(\*\*[^*]+\*\*|`[^`]+`)/g
  let lastIndex = 0
  let match
  let key = 0

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index))
    }
    const token = match[0]
    if (token.startsWith('**')) {
      parts.push(
        <strong key={key++} className="font-semibold">
          {token.slice(2, -2)}
        </strong>
      )
    } else if (token.startsWith('`')) {
      parts.push(
        <code
          key={key++}
          className="rounded bg-accent px-1 py-0.5 font-mono text-[12px] text-foreground/90"
        >
          {token.slice(1, -1)}
        </code>
      )
    }
    lastIndex = match.index + token.length
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }
  return parts
}

function MessageMeta({ message, align }: { message: ChatMessage; align: 'left' | 'right' }) {
  const isUser = message.role === 'user'
  return (
    <div
      className={cn(
        'mt-1.5 flex items-center gap-2 text-[10px] text-muted-foreground/70',
        align === 'right' ? 'justify-end' : 'justify-start'
      )}
    >
      {isUser ? (
        // User messages: show input tokens
        typeof message.inputTokens === 'number' && message.inputTokens > 0 ? (
          <span>{message.inputTokens} in</span>
        ) : typeof message.tokens === 'number' ? (
          <span>{message.tokens} tokens</span>
        ) : null
      ) : (
        // AI messages: show only output tokens
        typeof message.outputTokens === 'number' && message.outputTokens > 0 ? (
          <span>{message.outputTokens} out</span>
        ) : typeof message.tokens === 'number' && message.tokens > 0 ? (
          <span>{message.tokens} tokens</span>
        ) : null
      )}
    </div>
  )
}

/**
 * Parse markdown code blocks from AI response → create file activity entries.
 * Detects ```language\n...code...\n``` blocks and extracts them as files.
 * Tries to guess the filename from context (e.g. "title" tag in HTML, file path in comments).
 */
function parseCodeBlocks(content: string): FileActivity | undefined {
  const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g
  const files: ActivityFile[] = []
  let match
  let fileIndex = 0

  while ((match = codeBlockRegex.exec(content)) !== null) {
    const language = match[1] || 'text'
    const code = match[2].trim()
    if (!code || code.length < 10) continue // skip tiny blocks

    // Try to guess a filename
    let filename = `snippet-${fileIndex + 1}.${getExtensionForLanguage(language)}`

    // Check for HTML <title> tag
    if (language === 'html') {
      const titleMatch = code.match(/<title>(.*?)<\/title>/i)
      if (titleMatch) {
        const slug = titleMatch[1].trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
        if (slug) filename = `${slug}.html`
      }
    }

    // Check for file path comments at the top
    const firstLine = code.split('\n')[0]
    if (firstLine.includes('//') || firstLine.includes('#')) {
      const pathMatch = firstLine.match(/[\w/-]+\.\w+/)
      if (pathMatch) filename = pathMatch[0]
    }

    // Check for <!-- filename: xxx --> comments
    const commentMatch = code.match(/<!--\s*(?:file(?:name)?:\s*)?([\w/.-]+\.\w+)\s*-->/i)
    if (commentMatch) filename = commentMatch[1]

    files.push({
      name: filename,
      action: 'create',
      language,
      code,
      preview: language === 'html' ? code : undefined,
    })
    fileIndex++
  }

  if (files.length === 0) return undefined
  return { files }
}

function getExtensionForLanguage(lang: string): string {
  const map: Record<string, string> = {
    html: 'html',
    htm: 'html',
    css: 'css',
    js: 'js',
    javascript: 'js',
    jsx: 'jsx',
    ts: 'ts',
    typescript: 'ts',
    tsx: 'tsx',
    json: 'json',
    python: 'py',
    py: 'py',
    bash: 'sh',
    sh: 'sh',
    sql: 'sql',
    md: 'md',
    markdown: 'md',
    xml: 'xml',
    yaml: 'yml',
    yml: 'yml',
  }
  return map[lang.toLowerCase()] || 'txt'
}

/** Collapsible "🧠 Thought Process" row — shown before AI content */
function ThoughtProcessRow({ thought }: { thought: string }) {
  const [expanded, setExpanded] = React.useState(false)
  return (
    <div className="mb-3">
      <button
        onClick={() => setExpanded(!expanded)}
        className="group flex items-center gap-2 rounded-md py-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <Brain className="h-3.5 w-3.5 text-foreground/80" />
        <span className="font-medium">Thought Process</span>
        <ChevronDown
          className={cn(
            'h-3 w-3 transition-transform',
            expanded ? 'rotate-0' : '-rotate-90'
          )}
        />
      </button>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="ml-5 mt-1 border-l border-border/60 pl-4">
              <p className="py-1 text-[12px] leading-relaxed text-muted-foreground">
                {thought}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Collapsible "⚡ Wrote N files >" row with file list */
function FileActivityRow({
  activity,
  onSelectFile,
}: {
  activity: { files: ActivityFile[] }
  onSelectFile: (file: ActivityFile) => void
}) {
  const [expanded, setExpanded] = React.useState(false)
  const createCount = activity.files.filter((f) => f.action === 'create').length
  const editCount = activity.files.filter((f) => f.action === 'edit').length
  const deleteCount = activity.files.filter((f) => f.action === 'delete').length

  const summary = [
    createCount > 0 && `${createCount} create`,
    editCount > 0 && `${editCount} edit`,
    deleteCount > 0 && `${deleteCount} delete`,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="mt-3">
      <div className="flex items-center">
        <button
          onClick={() => setExpanded(!expanded)}
          className="group flex items-center gap-2 rounded-md py-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <Zap className="h-3.5 w-3.5 text-foreground/80" />
          <span className="font-medium">
            Wrote {activity.files.length} file{activity.files.length !== 1 ? 's' : ''}
          </span>
          <ChevronDown
            className={cn(
              'h-3 w-3 transition-transform',
              expanded ? 'rotate-0' : '-rotate-90'
            )}
          />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="ml-5 mt-1 space-y-0.5 border-l border-border/60 pl-4">
              {activity.files.map((file, i) => (
                <FileRow key={i} file={file} onSelect={onSelectFile} />
              ))}
              <div className="flex items-center gap-2 py-1 text-[11px] text-muted-foreground/70">
                <Check className="h-3 w-3" />
                <span>Done</span>
                <span className="text-border">·</span>
                <span>{summary}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function FileRow({
  file,
  onSelect,
}: {
  file: ActivityFile
  onSelect: (file: ActivityFile) => void
}) {
  const config = {
    create: { icon: FilePlus, label: 'Create file', color: 'text-foreground/70' },
    edit: { icon: FileEdit, label: 'Edit file', color: 'text-foreground/70' },
    delete: { icon: FileX, label: 'Delete file', color: 'text-foreground/70' },
  }[file.action]
  const Icon = config.icon
  const clickable = Boolean(file.code || file.preview)

  const downloadFile = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!file.code) return
    const blob = new Blob([file.code], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = file.name
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div
      onClick={() => clickable && onSelect(file)}
      className={cn(
        'flex w-full items-center gap-2 rounded-md py-0.5 pr-2 text-left text-[12px] transition-colors',
        clickable && 'hover:bg-accent cursor-pointer'
      )}
      title={clickable ? 'View code' : undefined}
    >
      <Icon className={cn('h-3 w-3 shrink-0', config.color)} />
      <span className="text-muted-foreground">{config.label}</span>
      <code className="flex-1 truncate font-mono text-foreground/90">{file.name}</code>
      {/* Additions / Deletions for edit actions */}
      {file.action === 'edit' && (file.additions != null || file.deletions != null) && (
        <span className="flex shrink-0 items-center gap-1.5 font-mono text-[10px]">
          {file.additions != null && (
            <span className="text-foreground">+{file.additions}</span>
          )}
          {file.deletions != null && (
            <span className="text-muted-foreground">-{file.deletions}</span>
          )}
        </span>
      )}
      {/* Download button */}
      {file.code && (
        <button
          onClick={downloadFile}
          className="shrink-0 rounded border border-border/40 px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          title={`Download ${file.name}`}
          aria-label="Download file"
        >
          Download
        </button>
      )}
      {clickable && (
        <span className="shrink-0 text-[10px] text-muted-foreground/60 transition-colors group-hover:text-foreground">
          →
        </span>
      )}
    </div>
  )
}

/** Collapsible "📋 Todos" row with checkable items */
function TodosRow({ todos }: { todos: TodoItem[] }) {
  const [expanded, setExpanded] = React.useState(true)
  const [items, setItems] = React.useState(todos)
  const doneCount = items.filter((t) => t.done).length

  const toggle = (id: string) => {
    setItems((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    )
  }

  return (
    <div className="mb-3">
      {/* Card container — dark rounded box like the reference */}
      <div className="overflow-hidden rounded-xl border border-border/60 bg-card/40">
        {/* Header — clickable to collapse */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="group flex w-full items-center gap-2 px-3 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <ListTodo className="h-3.5 w-3.5 text-foreground/80" />
          <span className="font-medium">Todos</span>
          <span className="rounded-full bg-accent px-1.5 py-0.5 text-[9px] font-semibold text-foreground/70">
            {doneCount}/{items.length}
          </span>
          <ChevronDown
            className={cn(
              'ml-auto h-3 w-3 transition-transform',
              expanded ? 'rotate-0' : '-rotate-90'
            )}
          />
        </button>

        {/* Items list */}
        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="space-y-0.5 px-3 pb-2">
                {items.map((todo) => (
                  <button
                    key={todo.id}
                    onClick={(e) => {
                      e.stopPropagation()
                      toggle(todo.id)
                    }}
                    className="flex w-full items-center gap-2 py-1 text-left text-[12px] transition-colors hover:text-foreground"
                  >
                    {todo.done ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-foreground" />
                    ) : (
                      <Circle className="h-3.5 w-3.5 shrink-0 text-muted-foreground/40" />
                    )}
                    <span
                      className={cn(
                        todo.done
                          ? 'text-muted-foreground line-through'
                          : 'text-foreground/85'
                      )}
                    >
                      {todo.text}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function TypingIndicator({ progressSteps }: { progressSteps: { text: string; done: boolean }[] }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mb-8"
    >
      {/* Progress steps — fake agent activity */}
      {progressSteps.length > 0 && (
        <div className="mb-3 space-y-0.5">
          {progressSteps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 text-[12px]"
            >
              {step.done ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-foreground" />
              ) : (
                <motion.span
                  className="h-3.5 w-3.5 shrink-0 rounded-full border-2 border-foreground/30 border-t-foreground"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                />
              )}
              <span className={cn(step.done ? 'text-muted-foreground' : 'text-foreground')}>
                {step.text}
              </span>
            </motion.div>
          ))}
        </div>
      )}
      {/* Typing dots */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-foreground"
              animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
              transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
            />
          ))}
        </div>
        <span className="text-[11px] text-muted-foreground">Thinking…</span>
      </div>
    </motion.div>
  )
}
