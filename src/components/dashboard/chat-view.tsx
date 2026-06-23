'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Pin, Paperclip, Send, Sparkles, Globe, FileUp, Code2, ChevronDown, Zap, FileText, FilePlus, FileEdit, FileX, Check, ListTodo, CheckCircle2, Circle } from 'lucide-react'
import { CHAT_THREADS, CHAT_MESSAGES, type ChatMessage, type TodoItem, type ActivityFile } from '@/lib/constants'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu'
import { CodePreviewPanel } from '@/components/dashboard/code-preview-panel'
import { cn } from '@/lib/utils'

interface ModelOption {
  id: string
  name: string
  vendor: 'Claude' | 'ChatGPT' | 'Other'
  description: string
}

const MODELS: ModelOption[] = [
  { id: 'claude-opus-4-8', name: 'Claude Opus 4.8', vendor: 'Claude', description: 'Most capable. Best for complex reasoning.' },
  { id: 'claude-opus-4-7', name: 'Claude Opus 4.7', vendor: 'Claude', description: 'Previous Opus. Strong, stable, cheaper.' },
  { id: 'claude-sonnet-4-6', name: 'Claude Sonnet 4.6', vendor: 'Claude', description: 'Balanced speed and intelligence.' },
  { id: 'chatgpt-5-5', name: 'ChatGPT 5.5', vendor: 'ChatGPT', description: 'Latest OpenAI frontier model.' },
  { id: 'chatgpt-5', name: 'ChatGPT 5', vendor: 'ChatGPT', description: 'Previous generation. Reliable.' },
  { id: 'gemini-3-pro', name: 'Gemini 3 Pro', vendor: 'Other', description: 'Google. Long context, multimodal.' },
  { id: 'llama-4-405b', name: 'Llama 4 405B', vendor: 'Other', description: 'Open-source. Self-hostable.' },
  { id: 'mistral-large-3', name: 'Mistral Large 3', vendor: 'Other', description: 'European. Strong code generation.' },
]

interface ChatViewProps {
  activeThread: string
}

export function ChatView({ activeThread }: ChatViewProps) {
  const activeThreadData = CHAT_THREADS.find((t) => t.id === activeThread) ?? CHAT_THREADS[0]

  const [input, setInput] = React.useState('')
  const [typing, setTyping] = React.useState(false)
  const [localMessages, setLocalMessages] = React.useState<ChatMessage[]>(CHAT_MESSAGES)
  const [selectedModel, setSelectedModel] = React.useState<ModelOption>(MODELS[0])
  const [selectedFile, setSelectedFile] = React.useState<ActivityFile | null>(null)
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
      tokens: Math.max(8, Math.round(input.trim().split(/\s+/).length * 1.4)),
    }
    setLocalMessages((m) => [...m, userMsg])
    setInput('')
    setTyping(true)

    setTimeout(() => {
      // Pick a varied response — sometimes with file activity + todos
      const responses: ChatMessage[] = [
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content:
            "Got it. I can spin up the next steps — want me to scaffold the page, draft feature bullets, or generate an OG image?",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          tokens: 32,
          citations: [{ label: 'notion://brand-voice', ref: 'notion' }],
        },
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content:
            "Done. I've drafted the changes and queued the Reviewer agent. You can see the diff in the artifact panel on the right.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          tokens: 41,
          fileActivity: {
            files: [
              { name: 'components/cta-section.tsx', action: 'create' },
              { name: 'app/api/subscribe/route.ts', action: 'create' },
            ],
          },
          todos: [
            { id: 'td-a1', text: 'Draft CTA copy', done: true },
            { id: 'td-a2', text: 'Build subscribe API route', done: true },
            { id: 'td-a3', text: 'Wire up form submission', done: false },
          ],
        },
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content:
            "I pulled five relevant snippets from your knowledge base. The top match is from `notion://brand-voice`. Want me to cite all five?",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          tokens: 36,
          citations: [{ label: 'notion://brand-voice', ref: 'notion' }],
        },
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content:
            "Scaffolded. Three files created and a preview is deploying now. I'll ping you when it's live.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          tokens: 28,
          fileActivity: {
            files: [
              { name: 'app/page.tsx', action: 'edit' },
              { name: 'components/hero.tsx', action: 'edit' },
              { name: 'lib/constants.ts', action: 'edit' },
              { name: 'public/og.png', action: 'create' },
              { name: '.env.local', action: 'edit' },
            ],
          },
          todos: [
            { id: 'td-b1', text: 'Update hero copy', done: true },
            { id: 'td-b2', text: 'Generate OG image', done: true },
            { id: 'td-b3', text: 'Deploy preview', done: true },
            { id: 'td-b4', text: 'Notify on deploy complete', done: false },
          ],
        },
      ]
      const aiMsg = responses[Math.floor(Math.random() * responses.length)]
      setLocalMessages((m) => [...m, aiMsg])
      setTyping(false)
    }, 1600)
  }

  return (
    <div className="relative flex h-full flex-col overflow-hidden">
      {/* Header — model selector dropdown on the left (replaces chat title/description/agents badge) */}
      <div className="flex items-center justify-between border-b border-border/60 px-5 py-2.5">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="group flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-semibold text-foreground transition-colors hover:bg-accent">
              {selectedModel.name}
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:translate-y-0.5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-72">
            <DropdownMenuLabel className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
              Claude
            </DropdownMenuLabel>
            {MODELS.filter((m) => m.vendor === 'Claude').map((m) => (
              <ModelItem
                key={m.id}
                model={m}
                selected={selectedModel.id === m.id}
                onSelect={() => setSelectedModel(m)}
              />
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
              ChatGPT
            </DropdownMenuLabel>
            {MODELS.filter((m) => m.vendor === 'ChatGPT').map((m) => (
              <ModelItem
                key={m.id}
                model={m}
                selected={selectedModel.id === m.id}
                onSelect={() => setSelectedModel(m)}
              />
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
              Other
            </DropdownMenuLabel>
            {MODELS.filter((m) => m.vendor === 'Other').map((m) => (
              <ModelItem
                key={m.id}
                model={m}
                selected={selectedModel.id === m.id}
                onSelect={() => setSelectedModel(m)}
              />
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {activeThreadData?.pinned && <Pin className="h-3.5 w-3.5 text-muted-foreground" />}
      </div>

      {/* Chat content area — full width */}
      <div className="flex-1 overflow-y-auto">
        {localMessages.length === 0 ? (
          <Greeting />
        ) : (
          <div className="mx-auto max-w-3xl px-6 py-8">
            {localMessages.map((msg, i) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                isLast={i === localMessages.length - 1}
                onSelectFile={setSelectedFile}
              />
            ))}
            {typing && <TypingIndicator />}
            <div ref={messagesEndRef} className="h-4" />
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

      {/* Code preview panel — slides in from the right when a file is clicked */}
      <CodePreviewPanel file={selectedFile} onClose={() => setSelectedFile(null)} />
    </div>
  )
}

function ModelItem({
  model,
  selected,
  onSelect,
}: {
  model: ModelOption
  selected: boolean
  onSelect: () => void
}) {
  return (
    <DropdownMenuItem onClick={onSelect} className="flex-col items-start gap-0.5 py-2">
      <div className="flex w-full items-center justify-between">
        <span className="text-sm font-medium">{model.name}</span>
        {selected && <Check className="h-3.5 w-3.5 text-foreground" />}
      </div>
      <span className="text-[11px] text-muted-foreground">{model.description}</span>
    </DropdownMenuItem>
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
}: {
  message: ChatMessage
  isLast: boolean
  onSelectFile: (file: ActivityFile) => void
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
        </div>
        <MessageMeta message={message} align="right" />
      </motion.div>
    )
  }

  // AI message: no avatar, no name, no box — plain text on background, left-aligned
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mb-8"
    >
      <div className="max-w-[90%] text-sm leading-relaxed text-foreground/95">
        {renderContent(message.content)}
      </div>

      {/* File activity row */}
      {message.fileActivity && (
        <FileActivityRow activity={message.fileActivity} onSelectFile={onSelectFile} />
      )}

      {/* Todos row */}
      {message.todos && <TodosRow todos={message.todos} />}

      {/* Citations */}
      {message.citations && message.citations.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] text-muted-foreground">Sources:</span>
          {message.citations.map((c, i) => (
            <span
              key={i}
              className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-medium text-foreground/80"
            >
              {c.label}
            </span>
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
  return (
    <div
      className={cn(
        'mt-1.5 flex items-center gap-2 text-[10px] text-muted-foreground/70',
        align === 'right' ? 'justify-end' : 'justify-start'
      )}
    >
      {typeof message.tokens === 'number' && (
        <span>{message.tokens} tokens</span>
      )}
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
  const [expanded, setExpanded] = React.useState(true)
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
          <Zap className="h-3.5 w-3.5 fill-foreground/80 text-foreground/80" />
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

  return (
    <button
      onClick={() => clickable && onSelect(file)}
      disabled={!clickable}
      className={cn(
        'flex w-full items-center gap-2 rounded-md py-0.5 pr-2 text-left text-[12px] transition-colors',
        clickable && 'hover:bg-accent cursor-pointer'
      )}
      title={clickable ? 'View code' : undefined}
    >
      <Icon className={cn('h-3 w-3 shrink-0', config.color)} />
      <span className="text-muted-foreground">{config.label}</span>
      <code className="flex-1 truncate font-mono text-foreground/90">{file.name}</code>
      {clickable && (
        <span className="shrink-0 text-[10px] text-muted-foreground/60 transition-colors group-hover:text-foreground">
          →
        </span>
      )}
    </button>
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
    <div className="mt-3">
      <button
        onClick={() => setExpanded(!expanded)}
        className="group flex items-center gap-2 rounded-md py-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ListTodo className="h-3.5 w-3.5 text-foreground/80" />
        <span className="font-medium">Todos</span>
        <span className="rounded-full bg-accent px-1.5 py-0.5 text-[9px] font-semibold text-foreground/70">
          {doneCount}/{items.length}
        </span>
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
            <div className="ml-5 mt-1 space-y-0.5 border-l border-border/60 pl-4">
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
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-foreground/80" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 shrink-0 text-muted-foreground/50" />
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
  )
}

function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mb-8"
    >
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
    </motion.div>
  )
}
