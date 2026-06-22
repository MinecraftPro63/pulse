'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageSquare, FileUp, Globe, Send, Paperclip, Check, ArrowRight, Code2 } from 'lucide-react'
import { SectionHeading } from './section-heading'
import { cn } from '@/lib/utils'

type TabId = 'chat' | 'files' | 'generate'

const TABS: { id: TabId; label: string; icon: typeof MessageSquare }[] = [
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'files', label: 'Files', icon: FileUp },
  { id: 'generate', label: 'Generate', icon: Globe },
]

export function InteractiveDemo() {
  const [active, setActive] = React.useState<TabId>('chat')

  return (
    <section
      id="demo"
      className="relative overflow-hidden border-y border-border/40 bg-card/20 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="See it in action"
          title={
            <>
              Try the workspace.
              <br />
              <span className="text-gradient-pulse">No signup required.</span>
            </>
          }
          description="A live, clickable preview of Pulse.ai. Switch between chat, file upload and website generation to feel the rhythm."
        />

        {/* Tabs */}
        <div className="mx-auto mt-12 flex w-fit items-center gap-1 rounded-full border border-border/60 bg-card/40 p-1 backdrop-blur-sm">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActive(tab.id)}
              className={cn(
                'relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors',
                active === tab.id
                  ? 'text-white'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {active === tab.id && (
                <motion.div
                  layoutId="demo-tab-bg"
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-pulse to-pulse-glow shadow-lg"
                  transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                />
              )}
              <tab.icon className="relative z-10 h-4 w-4" />
              <span className="relative z-10">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Demo panel */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.7 }}
          className="relative mx-auto mt-8 max-w-5xl"
        >
          <div className="overflow-hidden rounded-2xl border border-border/80 bg-card/80 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center gap-2 border-b border-border/60 px-4 py-3">
              <div className="flex gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
                <div className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" />
                <div className="h-2.5 w-2.5 rounded-full bg-green-400/70" />
              </div>
              <div className="mx-auto text-xs text-muted-foreground">
                pulse.ai / {active}
              </div>
            </div>

            <div className="min-h-[440px]">
              <AnimatePresence mode="wait">
                {active === 'chat' && <ChatDemo key="chat" />}
                {active === 'files' && <FilesDemo key="files" />}
                {active === 'generate' && <GenerateDemo key="generate" />}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/* ============ CHAT DEMO ============ */
function ChatDemo() {
  const [messages, setMessages] = React.useState<{ role: 'user' | 'ai'; content: string }[]>([
    {
      role: 'user',
      content: 'Summarize the Q3 positioning doc and draft 3 hero headlines.',
    },
    {
      role: 'ai',
      content:
        'Read the doc. Three themes: speed, trust, integration. Here are three headline options:\n\n1. "Agents that ship, not just demo."\n2. "One SDK. Every model. Production-ready."\n3. "The fastest path from prompt to production."',
    },
  ])
  const [input, setInput] = React.useState('')
  const [typing, setTyping] = React.useState(false)

  const send = () => {
    if (!input.trim()) return
    const userMsg = { role: 'user' as const, content: input }
    setMessages((m) => [...m, userMsg])
    setInput('')
    setTyping(true)
    setTimeout(() => {
      setMessages((m) => [
        ...m,
        {
          role: 'ai',
          content:
            'Got it. I can spin up the next steps — want me to scaffold the page, draft feature bullets, or generate an OG image?',
        },
      ])
      setTyping(false)
    }, 1400)
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex h-[440px] flex-col"
    >
      <div className="flex-1 space-y-3 overflow-y-auto p-5">
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className={msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
          >
            <div
              className={cn(
                'max-w-[80%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm',
                msg.role === 'user'
                  ? 'rounded-tr-sm bg-gradient-to-br from-pulse to-pulse-glow text-white shadow-lg'
                  : 'rounded-tl-sm border border-border/60 bg-background/60'
              )}
            >
              {msg.content}
            </div>
          </motion.div>
        ))}
        {typing && (
          <div className="flex items-center gap-1.5 pl-2">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="h-1.5 w-1.5 rounded-full bg-pulse"
                animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
                transition={{
                  duration: 0.8,
                  repeat: Infinity,
                  delay: i * 0.15,
                }}
              />
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-border/60 p-4">
        <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-background/60 px-3 py-2">
          <Paperclip className="h-4 w-4 text-muted-foreground" />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder="Ask anything…"
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <button
            onClick={send}
            className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-r from-pulse to-pulse-glow text-white"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  )
}

/* ============ FILES DEMO ============ */
function FilesDemo() {
  const [dragOver, setDragOver] = React.useState(false)
  const [uploaded, setUploaded] = React.useState<string[]>([])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="grid h-[440px] gap-4 p-5 md:grid-cols-[1fr_280px]"
    >
      {/* Drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragOver(false)
          const files = Array.from(e.dataTransfer.files).map((f) => f.name)
          setUploaded((u) => [...u, ...files])
        }}
        className={cn(
          'relative grid place-items-center rounded-2xl border-2 border-dashed p-8 text-center transition-all',
          dragOver
            ? 'border-pulse bg-pulse/5'
            : 'border-border/60 bg-background/40'
        )}
      >
        <motion.div
          animate={dragOver ? { scale: 1.05 } : { scale: 1 }}
          className="flex flex-col items-center gap-3"
        >
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-pulse to-pulse-glow shadow-lg">
            <FileUp className="h-6 w-6 text-white" />
          </div>
          <div>
            <p className="text-base font-semibold">Drop anything here</p>
            <p className="mt-1 text-xs text-muted-foreground">
              PDFs, docs, sheets, code, audio, video — up to 200 MB each
            </p>
          </div>
          <button className="mt-1 rounded-lg border border-border/60 bg-card/60 px-4 py-1.5 text-xs font-medium hover:bg-card">
            Browse files
          </button>
        </motion.div>
      </div>

      {/* Recent uploads */}
      <div className="flex flex-col rounded-2xl border border-border/60 bg-background/40 p-4">
        <span className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Recent uploads
        </span>
        <div className="flex-1 space-y-2 overflow-y-auto">
          {[
            'Q3-positioning.pdf',
            'customer-interviews.mp3',
            'pricing-model-v3.xlsx',
            'agent-sdk-spec.md',
            ...uploaded,
          ].map((file, i) => (
            <motion.div
              key={`${file}-${i}`}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              className="flex items-center gap-2.5 rounded-lg border border-border/50 bg-card/40 p-2.5"
            >
              <div className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-pulse/15">
                <Check className="h-3.5 w-3.5 text-pulse" />
              </div>
              <span className="flex-1 truncate text-xs">{file}</span>
              <span className="text-[10px] text-muted-foreground">
                {i < 4 ? 'indexed' : 'new'}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

/* ============ GENERATE DEMO ============ */
function GenerateDemo() {
  const [prompt, setPrompt] = React.useState(
    'A dark, minimal SaaS landing page for an AI agent SDK — purple accent, hero with floating dashboard.'
  )
  const [stage, setStage] = React.useState<'idle' | 'generating' | 'done'>('idle')
  const [progress, setProgress] = React.useState(0)

  const generate = () => {
    setStage('generating')
    setProgress(0)
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval)
          setStage('done')
          return 100
        }
        return p + 4
      })
    }, 80)
  }

  const STEPS = [
    { at: 20, label: 'Planning information architecture' },
    { at: 40, label: 'Drafting copy & layout' },
    { at: 60, label: 'Generating components' },
    { at: 80, label: 'Wiring up Next.js routes' },
    { at: 100, label: 'Deploying preview' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="grid h-[440px] gap-4 p-5 md:grid-cols-2"
    >
      {/* Prompt side */}
      <div className="flex flex-col gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Describe what to build
        </span>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="min-h-[140px] flex-1 resize-none rounded-xl border border-border/60 bg-background/60 p-3 text-sm outline-none focus:border-pulse/50"
          placeholder="e.g. A dark SaaS landing page for…"
        />
        <button
          onClick={generate}
          disabled={stage === 'generating'}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pulse to-pulse-glow px-4 py-2.5 text-sm font-medium text-white shadow-lg disabled:opacity-60"
        >
          {stage === 'generating' ? (
            <>Generating… {progress}%</>
          ) : (
            <>
              <Code2 className="h-4 w-4" />
              Generate site
            </>
          )}
        </button>
      </div>

      {/* Output side */}
      <div className="flex flex-col rounded-xl border border-border/60 bg-background/40 p-4">
        <span className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Output
        </span>

        {stage === 'idle' && (
          <div className="grid flex-1 place-items-center text-center text-xs text-muted-foreground">
            <div>
              <Globe className="mx-auto mb-2 h-8 w-8 opacity-40" />
              Your generated site will appear here
            </div>
          </div>
        )}

        {stage === 'generating' && (
          <div className="flex flex-1 flex-col gap-2.5">
            {STEPS.map((step) => (
              <div
                key={step.label}
                className={cn(
                  'flex items-center gap-2 rounded-lg border p-2 text-xs transition-all',
                  progress >= step.at
                    ? 'border-pulse/40 bg-pulse/5 text-foreground'
                    : 'border-border/40 text-muted-foreground/60'
                )}
              >
                <div
                  className={cn(
                    'grid h-5 w-5 place-items-center rounded-full text-[10px]',
                    progress >= step.at
                      ? 'bg-gradient-to-br from-pulse to-pulse-glow text-white'
                      : 'bg-accent'
                  )}
                >
                  {progress >= step.at ? <Check className="h-3 w-3" /> : '·'}
                </div>
                {step.label}
              </div>
            ))}
            <div className="mt-auto h-1.5 overflow-hidden rounded-full bg-accent">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-pulse to-pulse-glow"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.2 }}
              />
            </div>
          </div>
        )}

        {stage === 'done' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-1 flex-col"
          >
            <div className="relative flex-1 overflow-hidden rounded-lg border border-border/60 bg-background">
              {/* Fake website preview */}
              <div className="absolute inset-0 bg-gradient-to-br from-background via-card to-background p-4">
                <div className="mb-3 h-8 w-32 rounded-md bg-gradient-to-r from-pulse to-pulse-glow" />
                <div className="mb-2 h-6 w-3/4 rounded bg-foreground/80" />
                <div className="mb-4 h-6 w-1/2 rounded bg-foreground/40" />
                <div className="mb-3 flex gap-2">
                  <div className="h-8 w-28 rounded bg-pulse" />
                  <div className="h-8 w-28 rounded border border-border" />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="rounded border border-border/60 bg-card/60 p-2"
                    >
                      <div className="mb-1 h-4 w-4 rounded bg-pulse/40" />
                      <div className="mb-1 h-2 w-full rounded bg-foreground/30" />
                      <div className="h-2 w-2/3 rounded bg-foreground/20" />
                    </div>
                  ))}
                </div>
              </div>
              {/* Floating check badge */}
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 12 }}
                className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-emerald-500 text-white shadow-lg"
              >
                <Check className="h-4 w-4" />
              </motion.div>
            </div>
            <a
              href="#"
              className="mt-3 flex items-center justify-center gap-1.5 rounded-lg border border-border/60 bg-card/60 px-3 py-2 text-xs font-medium hover:bg-card"
            >
              Open preview
              <ArrowRight className="h-3 w-3" />
            </a>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}
