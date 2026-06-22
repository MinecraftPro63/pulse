'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Globe, Code2, Image as ImageIcon, Sparkles, Check, ArrowRight, Wand2 } from 'lucide-react'
import { cn } from '@/lib/utils'

type Mode = 'website' | 'code' | 'image'

const MODES: { id: Mode; label: string; icon: typeof Globe; desc: string }[] = [
  { id: 'website', label: 'Website', icon: Globe, desc: 'Generate a full Next.js site' },
  { id: 'code', label: 'Code', icon: Code2, desc: 'Scaffold APIs, components, tests' },
  { id: 'image', label: 'Image', icon: ImageIcon, desc: 'Hero shots, illustrations, OG images' },
]

export function GenerateView() {
  const [mode, setMode] = React.useState<Mode>('website')
  const [prompt, setPrompt] = React.useState('')
  const [stage, setStage] = React.useState<'idle' | 'generating' | 'done'>('idle')
  const [progress, setProgress] = React.useState(0)

  const presets: Record<Mode, string[]> = {
    website: [
      'A dark SaaS landing page for an AI agent SDK — purple accent, hero with floating dashboard.',
      'A minimal portfolio site for a photographer — large images, three sections.',
      'A docs site for an open-source library — sidebar nav, code blocks, search.',
    ],
    code: [
      'A Next.js API route that handles Stripe webhooks with signature verification.',
      'A React hook that debounces any value with a configurable delay.',
      'A Prisma schema for a multi-tenant SaaS app with teams and roles.',
    ],
    image: [
      'Hero image — abstract gradient orb, dark background, futuristic.',
      'OG image — 1200x630, bold headline, brand colors, minimal.',
      'Icon set — 24px line icons, consistent stroke, tech-themed.',
    ],
  }

  const generate = () => {
    if (!prompt.trim()) return
    setStage('generating')
    setProgress(0)
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval)
          setStage('done')
          return 100
        }
        return p + 3
      })
    }, 60)
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <div>
        <h2 className="text-xl font-semibold">Generate</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Describe what you want. Pulse builds it — websites, code, images.
        </p>
      </div>

      {/* Mode picker */}
      <div className="grid gap-3 sm:grid-cols-3">
        {MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => {
              setMode(m.id)
              setStage('idle')
              setProgress(0)
            }}
            className={cn(
              'group relative overflow-hidden rounded-xl border p-4 text-left transition-all',
              mode === m.id
                ? 'border-pulse/40 bg-card shadow-[0_0_36px_-12px_color-mix(in_oklch,var(--pulse)_50%,transparent)]'
                : 'border-border/60 bg-card/40 hover:border-border hover:bg-card/70'
            )}
          >
            <div
              className={cn(
                'mb-3 grid h-10 w-10 place-items-center rounded-lg transition-all',
                mode === m.id
                  ? 'bg-gradient-to-br from-pulse to-pulse-glow text-white'
                  : 'bg-accent text-muted-foreground'
              )}
            >
              <m.icon className="h-5 w-5" />
            </div>
            <div className="text-sm font-semibold">{m.label}</div>
            <div className="mt-0.5 text-xs text-muted-foreground">{m.desc}</div>
          </button>
        ))}
      </div>

      {/* Generator */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Prompt side */}
        <div className="flex flex-col gap-3">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Prompt
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={`Describe the ${mode} you want to generate…`}
            className="min-h-[160px] resize-none rounded-xl border border-border/60 bg-background/60 p-3 text-sm outline-none focus:border-pulse/50"
          />

          {/* Presets */}
          <div>
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Try one of these
            </span>
            <div className="flex flex-wrap gap-2">
              {presets[mode].map((p, i) => (
                <button
                  key={i}
                  onClick={() => setPrompt(p)}
                  className="rounded-full border border-border/60 bg-card/40 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-pulse/40 hover:text-foreground"
                >
                  {p.length > 60 ? p.slice(0, 60) + '…' : p}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={generate}
            disabled={!prompt.trim() || stage === 'generating'}
            className="group relative mt-2 flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-pulse to-pulse-glow px-4 py-2.5 text-sm font-medium text-white shadow-lg disabled:opacity-50"
          >
            <span className="relative z-10 flex items-center gap-2">
              <Wand2 className="h-4 w-4" />
              {stage === 'generating' ? `Generating… ${progress}%` : `Generate ${mode}`}
            </span>
            <span className="absolute inset-0 -translate-x-full bg-white/20 transition-transform duration-500 group-hover:translate-x-full" />
          </button>
        </div>

        {/* Output side */}
        <div className="flex flex-col rounded-xl border border-border/60 bg-background/40 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Output
            </span>
            {stage === 'done' && (
              <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-400">
                <Check className="h-3 w-3" />
                Complete
              </span>
            )}
          </div>

          <AnimatePresence mode="wait">
            {stage === 'idle' && (
              <motion.div
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid flex-1 place-items-center text-center text-xs text-muted-foreground"
              >
                <div>
                  <Sparkles className="mx-auto mb-2 h-8 w-8 opacity-40" />
                  Your generated {mode} will appear here
                </div>
              </motion.div>
            )}

            {stage === 'generating' && (
              <motion.div
                key="generating"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-1 flex-col gap-3"
              >
                {[
                  { at: 20, label: 'Parsing prompt' },
                  { at: 40, label: 'Planning structure' },
                  { at: 60, label: 'Generating content' },
                  { at: 80, label: 'Compiling output' },
                  { at: 100, label: 'Finalizing' },
                ].map((step) => (
                  <div
                    key={step.label}
                    className={cn(
                      'flex items-center gap-2 rounded-lg border p-2.5 text-xs transition-all',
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
              </motion.div>
            )}

            {stage === 'done' && (
              <motion.div
                key="done"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-1 flex-col"
              >
                {mode === 'website' && <WebsitePreview />}
                {mode === 'code' && <CodePreview />}
                {mode === 'image' && <ImagePreview />}

                <div className="mt-3 flex gap-2">
                  <button className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border/60 bg-card/60 px-3 py-2 text-xs font-medium hover:bg-card">
                    Open
                    <ArrowRight className="h-3 w-3" />
                  </button>
                  <button className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border/60 bg-card/60 px-3 py-2 text-xs font-medium hover:bg-card">
                    Copy
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

function WebsitePreview() {
  return (
    <div className="relative flex-1 overflow-hidden rounded-lg border border-border/60 bg-background p-4">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-emerald-500 text-white shadow-lg"
      >
        <Check className="h-4 w-4" />
      </motion.div>
      <div className="mb-4 h-8 w-32 rounded-md bg-gradient-to-r from-pulse to-pulse-glow" />
      <div className="mb-2 h-6 w-3/4 rounded bg-foreground/80" />
      <div className="mb-4 h-6 w-1/2 rounded bg-foreground/40" />
      <div className="mb-4 flex gap-2">
        <div className="h-8 w-28 rounded bg-pulse" />
        <div className="h-8 w-28 rounded border border-border" />
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded border border-border/60 bg-card/60 p-2">
            <div className="mb-1 h-4 w-4 rounded bg-pulse/40" />
            <div className="mb-1 h-2 w-full rounded bg-foreground/30" />
            <div className="h-2 w-2/3 rounded bg-foreground/20" />
          </div>
        ))}
      </div>
    </div>
  )
}

function CodePreview() {
  return (
    <div className="relative flex-1 overflow-hidden rounded-lg border border-border/60 bg-[#0d0d12] p-4 font-mono text-[11px] leading-relaxed">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-emerald-500 text-white shadow-lg"
      >
        <Check className="h-4 w-4" />
      </motion.div>
      <div className="text-muted-foreground">{`// app/api/stripe/webhook/route.ts`}</div>
      <div><span className="text-purple-400">import</span> <span className="text-sky-300">Stripe</span> <span className="text-purple-400">from</span> <span className="text-amber-300">&apos;stripe&apos;</span>;</div>
      <div><span className="text-purple-400">import</span> {'{'} <span className="text-sky-300">headers</span> {'}'} <span className="text-purple-400">from</span> <span className="text-amber-300">&apos;next/headers&apos;</span>;</div>
      <div className="mt-2"><span className="text-purple-400">const</span> <span className="text-sky-300">stripe</span> = <span className="text-purple-400">new</span> <span className="text-emerald-300">Stripe</span>(process.env.<span className="text-sky-300">STRIPE_KEY</span>!);</div>
      <div className="mt-2"><span className="text-purple-400">export async function</span> <span className="text-yellow-200">POST</span>(req: <span className="text-sky-300">Request</span>) {'{'}</div>
      <div className="pl-4"><span className="text-purple-400">const</span> body = <span className="text-purple-400">await</span> req.<span className="text-yellow-200">text</span>();</div>
      <div className="pl-4"><span className="text-purple-400">const</span> sig = <span className="text-sky-300">headers</span>().<span className="text-yellow-200">get</span>(<span className="text-amber-300">&apos;stripe-signature&apos;</span>)!;</div>
      <div className="pl-4"><span className="text-purple-400">try</span> {'{'}</div>
      <div className="pl-8"><span className="text-purple-400">const</span> event = stripe.webhooks.<span className="text-yellow-200">constructEvent</span>(body, sig, secret);</div>
      <div className="pl-8"><span className="text-purple-400">return</span> <span className="text-sky-300">Response</span>.<span className="text-yellow-200">json</span>({'{'} ok: <span className="text-purple-400">true</span> {'}'});</div>
      <div className="pl-4">{'}'} <span className="text-purple-400">catch</span> {'{'}</div>
      <div className="pl-8"><span className="text-purple-400">return</span> <span className="text-sky-300">Response</span>.<span className="text-yellow-200">json</span>({'{'} error: <span className="text-amber-300">&apos;bad sig&apos;</span> {'}'}, {'{'} status: <span className="text-pink-400">400</span> {'}'});</div>
      <div className="pl-4">{'}'}</div>
      <div>{'}'}</div>
    </div>
  )
}

function ImagePreview() {
  return (
    <div className="relative grid flex-1 place-items-center overflow-hidden rounded-lg border border-border/60 bg-background">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative h-48 w-48"
      >
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-pulse via-pulse-glow to-purple-700 blur-xl opacity-70" />
        <div
          className="relative h-48 w-48 rounded-full"
          style={{
            background:
              'radial-gradient(circle at 30% 25%, oklch(0.9 0.04 295), var(--pulse-glow) 35%, var(--pulse) 70%, oklch(0.3 0.15 290) 100%)',
            boxShadow: 'inset -16px -16px 40px rgba(0,0,0,0.4), 0 24px 60px -20px var(--pulse)',
          }}
        />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-emerald-500 text-white shadow-lg"
      >
        <Check className="h-4 w-4" />
      </motion.div>
    </div>
  )
}
