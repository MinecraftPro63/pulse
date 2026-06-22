'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Pin, Paperclip, Send, Sparkles, Globe, FileUp, Code2, ChevronDown } from 'lucide-react'
import { CHAT_THREADS, CHAT_MESSAGES, type ChatMessage } from '@/lib/constants'
import { cn } from '@/lib/utils'

interface ChatViewProps {
  activeThread: string
}

export function ChatView({ activeThread }: ChatViewProps) {
  const activeThreadData = CHAT_THREADS.find((t) => t.id === activeThread) ?? CHAT_THREADS[0]

  // Reset messages whenever the thread changes (mock — keep the same demo conversation)
  const [messages] = React.useState<ChatMessage[]>(CHAT_MESSAGES)
  const [input, setInput] = React.useState('')
  const [typing, setTyping] = React.useState(false)
  const [localMessages, setLocalMessages] = React.useState<ChatMessage[]>(CHAT_MESSAGES)
  const messagesEndRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [localMessages, typing])

  // When the thread changes, reset local messages to the seed
  React.useEffect(() => {
    setLocalMessages(CHAT_MESSAGES)
    setTyping(false)
  }, [activeThread])

  const send = () => {
    if (!input.trim()) return
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: input,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    setLocalMessages((m) => [...m, userMsg])
    setInput('')
    setTyping(true)

    setTimeout(() => {
      const responses = [
        'Got it. I can spin up the next steps — want me to scaffold the page, draft feature bullets, or generate an OG image?',
        "Done. I've drafted the changes and queued the Reviewer agent. You can see the diff in the artifact panel on the right.",
        'I pulled five relevant snippets from your knowledge base. The top match is from `notion://brand-voice`. Want me to cite all five?',
        "Scaffolded. Three files created and a preview is deploying now. I'll ping you when it's live.",
      ]
      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: responses[Math.floor(Math.random() * responses.length)],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        citations: [{ label: 'notion://brand-voice', ref: 'notion' }],
      }
      setLocalMessages((m) => [...m, aiMsg])
      setTyping(false)
    }, 1600)
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/60 px-5 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-sm font-semibold">
              {activeThreadData?.title ?? 'New chat'}
            </h2>
            {activeThreadData?.pinned && <Pin className="h-3 w-3 text-muted-foreground" />}
          </div>
          <p className="truncate text-xs text-muted-foreground">
            {activeThreadData?.preview}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-accent px-2.5 py-1 text-[10px] font-medium text-muted-foreground">
            4 agents
          </span>
          <button className="flex items-center gap-1 rounded-md border border-border/60 bg-card/40 px-2.5 py-1 text-xs text-muted-foreground hover:bg-card">
            GPT-class
            <ChevronDown className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Chat content area — full width, no secondary sidebar */}
      <div className="flex-1 overflow-y-auto">
        {localMessages.length === 0 ? (
          <Greeting />
        ) : (
          <div className="mx-auto max-w-3xl space-y-6 p-6">
            {localMessages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {typing && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-border/60 p-4">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-2xl border border-border/60 bg-card/60 p-2 backdrop-blur-sm">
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
                {[Paperclip, Globe, Code2, FileUp].map((Icon, i) => (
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
              <button
                onClick={send}
                disabled={!input.trim()}
                className="grid h-8 w-8 place-items-center rounded-lg bg-foreground text-background shadow-lg transition-all hover:opacity-90 disabled:opacity-40 disabled:shadow-none"
                aria-label="Send"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <p className="mt-2 text-center text-[10px] text-muted-foreground">
            Pulse can cite your knowledge base, generate files, and trigger multi-agent
            workflows. Press <kbd className="rounded border border-border bg-card px-1">Enter</kbd> to send.
          </p>
        </div>
      </div>
    </div>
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

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user'
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn('flex gap-3', isUser ? 'justify-end' : 'justify-start')}
    >
      {!isUser && (
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-foreground text-xs font-bold text-background">
          P
        </div>
      )}
      <div className={cn('max-w-[80%]', isUser && 'order-first')}>
        {!isUser && (
          <div className="mb-1 flex items-center gap-1.5">
            <span className="text-xs font-semibold">Pulse</span>
            <span className="text-[10px] text-muted-foreground">· {message.timestamp}</span>
          </div>
        )}
        <div
          className={cn(
            'whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
            isUser
              ? 'rounded-tr-sm bg-foreground text-background'
              : 'rounded-tl-sm border border-border/60 bg-card'
          )}
        >
          {message.content}
        </div>
        {message.citations && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] text-muted-foreground">Sources:</span>
            {message.citations.map((c, i) => (
              <span
                key={i}
                className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-medium text-foreground"
              >
                {c.label}
              </span>
            ))}
          </div>
        )}
      </div>
      {isUser && (
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent text-xs font-semibold text-foreground">
          PA
        </div>
      )}
    </motion.div>
  )
}

function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex items-center gap-3"
    >
      <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-foreground text-xs font-bold text-background">
        P
      </div>
      <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-border/60 bg-card px-4 py-3">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-foreground"
            animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
            transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
          />
        ))}
      </div>
    </motion.div>
  )
}
