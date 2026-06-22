'use client'

import * as React from 'react'
import { motion, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion'
import { ArrowRight, Sparkles, MessageSquare, Globe, Paperclip, Send, Search, Plus, Zap, ListTodo, Check, ChevronDown, FilePlus, Pin, Bot } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { GradientMesh } from '@/components/shared/gradient-mesh'
import { cn } from '@/lib/utils'

interface HeroProps {
  onLaunchApp: () => void
}

export function Hero({ onLaunchApp }: HeroProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  })

  const y = useTransform(scrollYProgress, [0, 1], [0, 120])
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.94])

  // Parallax tilt for floating mockup
  const rotateX = useMotionValue(0)
  const rotateY = useMotionValue(0)
  const rotateXSpring = useSpring(rotateX, { stiffness: 150, damping: 20 })
  const rotateYSpring = useSpring(rotateY, { stiffness: 150, damping: 20 })

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    rotateY.set(x * 14)
    rotateX.set(-y * 10)
  }
  const handleMouseLeave = () => {
    rotateX.set(0)
    rotateY.set(0)
  }

  return (
    <section
      ref={ref}
      className="relative isolate overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-32"
    >
      {/* Background layers */}
      <div className="absolute inset-0 -z-10 bg-grid [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)] opacity-40" />
      <GradientMesh variant="hero" className="-z-10" />

      <motion.div
        style={{ y, opacity, scale }}
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        {/* Announcement pill */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mb-8 flex w-fit items-center gap-2 rounded-full border border-border/70 bg-card/50 px-3 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur-sm"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-pulse opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-pulse" />
          </span>
          <span>Introducing Pulse.ai multi-agent workflows</span>
          <ArrowRight className="h-3 w-3" />
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.05 }}
          className="mx-auto max-w-5xl text-center text-5xl font-semibold tracking-tight text-foreground sm:text-6xl md:text-7xl lg:text-[5.5rem] lg:leading-[1.02]"
        >
          One workspace.
          <br />
          <span className="text-gradient-pulse">Infinite intelligence.</span>
        </motion.h1>

        {/* Sub-headline */}
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
          className="mx-auto mt-6 max-w-2xl text-center text-lg text-muted-foreground sm:text-xl"
        >
          Pulse.ai unifies AI chat, knowledge search, file analysis, code & website
          generation, multi-agent workflows and project management — so your team
          stops juggling tabs and starts shipping.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
          className="mx-auto mt-10 flex w-fit flex-col items-center gap-3 sm:flex-row"
        >
          <Button
            size="lg"
            onClick={onLaunchApp}
            className="group relative h-12 overflow-hidden bg-foreground px-7 text-base text-background transition-opacity hover:opacity-90"
          >
            <span className="relative z-10 flex items-center gap-2">
              Launch App
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
            <span className="absolute inset-0 -translate-x-full bg-white/25 transition-transform duration-700 group-hover:translate-x-full" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            asChild
            className="h-12 border-border/70 bg-card/40 px-7 text-base backdrop-blur-sm hover:bg-card/80"
          >
            <a href="#demo">
              <Sparkles className="mr-2 h-4 w-4 text-foreground" />
              Watch the demo
            </a>
          </Button>
        </motion.div>

        {/* Floating dashboard mockup */}
        <motion.div
          initial={{ opacity: 0, y: 80, rotateX: 25 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.45 }}
          className="relative mx-auto mt-16 max-w-6xl [perspective:2000px]"
        >
          <motion.div
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
              rotateX: rotateXSpring,
              rotateY: rotateYSpring,
              transformStyle: 'preserve-3d',
            }}
            className="relative"
          >
            {/* Glow under mockup */}
            <div
              className="absolute -inset-x-8 -bottom-8 -top-4 -z-10 rounded-[2rem] opacity-60 blur-3xl"
              style={{
                background:
                  'radial-gradient(ellipse at center, color-mix(in oklch, var(--pulse) 35%, transparent), transparent 60%)',
              }}
            />

            <DashboardMockup />
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  )
}

/**
 * The fake-but-convincing Pulse.ai dashboard preview.
 */
function DashboardMockup() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border/80 bg-card/95 shadow-2xl backdrop-blur-xl">
      {/* Window chrome */}
      <div className="flex items-center gap-2 border-b border-border/60 bg-card/80 px-4 py-3">
        <div className="flex gap-1.5">
          <div className="h-3 w-3 rounded-full bg-red-400/70" />
          <div className="h-3 w-3 rounded-full bg-yellow-400/70" />
          <div className="h-3 w-3 rounded-full bg-green-400/70" />
        </div>
        <div className="mx-auto flex items-center gap-2 rounded-md border border-border/50 bg-background/60 px-3 py-1 text-xs text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-foreground" />
          app.pulse.ai/chat
        </div>
      </div>

      {/* Body: sidebar + main */}
      <div className="flex h-[480px] sm:h-[520px]">
        {/* Sidebar */}
        <aside className="hidden w-[220px] flex-col border-r border-border/60 bg-sidebar/40 p-2 md:flex">
          {/* Logo */}
          <div className="flex h-10 items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <div
                className="grid h-7 w-7 place-items-center rounded-lg"
                style={{ background: 'var(--foreground)' }}
              >
                <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="var(--background)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 12 L6 12 L8 4 L12 20 L14 12 L18 12 L20 8 L22 12" />
                </svg>
              </div>
              <span className="text-sm font-semibold">Pulse.ai</span>
            </div>
          </div>

          {/* New chat box button with dropdown chevron */}
          <button className="mt-2 flex w-full items-center justify-between rounded-lg bg-foreground px-3 py-2 text-xs font-medium text-background">
            <span className="flex items-center gap-2">
              <Plus className="h-3.5 w-3.5" />
              New chat
            </span>
            <ChevronDown className="h-3 w-3 opacity-70" />
          </button>

          {/* Workspace nav */}
          <div className="mt-3 space-y-0.5">
            <div className="px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground/70">
              Workspace
            </div>
            {[
              { icon: Search, label: 'Search' },
              { icon: Sparkles, label: 'Generate' },
              { icon: MessageSquare, label: 'Projects' },
            ].map(({ icon: Icon, label }) => (
              <button
                key={label}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[11px] text-muted-foreground hover:bg-accent/50 hover:text-foreground"
              >
                <Icon className="h-3 w-3 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Pinned */}
          <div className="mt-3">
            <div className="flex items-center justify-between px-2 py-1">
              <span className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                Pinned
              </span>
              <Pin className="h-2 w-2 text-muted-foreground/50" />
            </div>
            <div className="space-y-0.5">
              <button className="flex w-full items-center gap-2 rounded-md bg-accent px-2 py-1.5 text-left">
                <MessageSquare className="h-2.5 w-2.5 shrink-0 text-foreground" />
                <span className="flex-1 truncate text-[10px] font-medium text-foreground">Q3 product launch</span>
                <span className="text-[8px] text-muted-foreground/70">2m</span>
              </button>
            </div>
          </div>

          {/* Recent — title + time only, no description */}
          <div className="mt-3 flex min-h-0 flex-1 flex-col">
            <div className="px-2 py-1">
              <span className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                Recent
              </span>
            </div>
            <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto">
              {[
                { title: 'Refactor auth middleware', time: '1h' },
                { title: 'Marketing site copy v3', time: '3h' },
                { title: 'Customer interviews', time: '1d' },
                { title: 'Database schema review', time: '1d' },
                { title: 'Onboarding flow redesign', time: '2d' },
                { title: 'Competitor analysis Q2', time: '3d' },
              ].map((thread, i) => (
                <button
                  key={i}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-accent/50"
                >
                  <MessageSquare className="h-2.5 w-2.5 shrink-0 text-muted-foreground/60" />
                  <span className="flex-1 truncate text-[10px] font-medium text-foreground/85">{thread.title}</span>
                  <span className="text-[8px] text-muted-foreground/70">{thread.time}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Bottom: profile */}
          <div className="mt-auto border-t border-border/60 pt-2">
            <button className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 hover:bg-accent">
              <div className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[8px] font-semibold text-background" style={{ background: 'var(--foreground)' }}>
                PA
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[10px] font-medium text-foreground">Pulse Admin</div>
                <div className="text-[8px] text-muted-foreground">Pro plan · Settings</div>
              </div>
            </button>
          </div>
        </aside>

        {/* Main chat area */}
        <main className="flex flex-1 flex-col bg-background/30">
          {/* Top bar */}
          <div className="flex items-center justify-between border-b border-border/60 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Q3 product launch plan</span>
              <Pin className="h-3 w-3 text-muted-foreground" />
              <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] text-muted-foreground">
                4 agents
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="hidden sm:inline">GPT-class</span>
              <div className="h-6 w-6 rounded-full bg-foreground" />
            </div>
          </div>

          {/* Chat content — new design: user bubble (bg-accent), AI plain text, tokens, file activity, todos */}
          <div className="flex-1 space-y-6 overflow-y-auto p-4">
            {/* User message — bg-accent bubble, right-aligned */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.7 }}
              className="flex flex-col items-end"
            >
              <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-accent px-4 py-2.5 text-xs leading-relaxed text-foreground">
                Draft the launch sequence for the agent SDK. I need hero copy, three feature bullets and a Next.js scaffold.
              </div>
              <span className="mt-1 text-[9px] text-muted-foreground/70">38 tokens</span>
            </motion.div>

            {/* AI message — plain text, no avatar, no name, no box */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.95 }}
              className="max-w-[90%]"
            >
              <div className="text-xs leading-relaxed text-foreground/95">
                On it. I&apos;ve drafted three headline options and queued the Builder agent to scaffold the Next.js page. Here&apos;s option 2 — the strongest based on your brand voice guide:
              </div>

              {/* File activity row */}
              <div className="mt-3">
                <div className="flex items-center gap-2 py-0.5 text-[11px] text-muted-foreground">
                  <Zap className="h-3 w-3 fill-foreground/80 text-foreground/80" />
                  <span className="font-medium">Wrote 3 files</span>
                  <ChevronDown className="h-3 w-3" />
                </div>
                <div className="ml-5 mt-0.5 space-y-0.5 border-l border-border/60 pl-3">
                  <div className="flex items-center gap-1.5 py-0.5 text-[10px]">
                    <FilePlus className="h-2.5 w-2.5 text-foreground/70" />
                    <span className="text-muted-foreground">Create file</span>
                    <code className="font-mono text-foreground/90">app/page.tsx</code>
                  </div>
                  <div className="flex items-center gap-1.5 py-0.5 text-[10px]">
                    <FilePlus className="h-2.5 w-2.5 text-foreground/70" />
                    <span className="text-muted-foreground">Create file</span>
                    <code className="font-mono text-foreground/90">components/hero.tsx</code>
                  </div>
                  <div className="flex items-center gap-1.5 py-0.5 text-[10px]">
                    <FilePlus className="h-2.5 w-2.5 text-foreground/70" />
                    <span className="text-muted-foreground">Create file</span>
                    <code className="font-mono text-foreground/90">components/feature-card.tsx</code>
                  </div>
                  <div className="flex items-center gap-1.5 py-0.5 text-[10px] text-muted-foreground/70">
                    <Check className="h-2.5 w-2.5" />
                    <span>Done</span>
                    <span className="text-border">·</span>
                    <span>3 create</span>
                  </div>
                </div>
              </div>

              {/* Todos row */}
              <div className="mt-2">
                <div className="flex items-center gap-2 py-0.5 text-[11px] text-muted-foreground">
                  <ListTodo className="h-3 w-3 text-foreground/80" />
                  <span className="font-medium">Todos</span>
                  <span className="rounded-full bg-accent px-1.5 py-0.5 text-[8px] font-semibold text-foreground/70">
                    2/4
                  </span>
                  <ChevronDown className="h-3 w-3" />
                </div>
                <div className="ml-5 mt-0.5 space-y-0.5 border-l border-border/60 pl-3">
                  <div className="flex items-center gap-1.5 py-0.5 text-[10px]">
                    <Check className="h-2.5 w-2.5 text-foreground/80" />
                    <span className="text-muted-foreground line-through">Draft hero copy</span>
                  </div>
                  <div className="flex items-center gap-1.5 py-0.5 text-[10px]">
                    <Check className="h-2.5 w-2.5 text-foreground/80" />
                    <span className="text-muted-foreground line-through">Scaffold Next.js page</span>
                  </div>
                  <div className="flex items-center gap-1.5 py-0.5 text-[10px]">
                    <div className="h-2.5 w-2.5 rounded-full border border-muted-foreground/50" />
                    <span className="text-foreground/85">Wire up email capture</span>
                  </div>
                  <div className="flex items-center gap-1.5 py-0.5 text-[10px]">
                    <div className="h-2.5 w-2.5 rounded-full border border-muted-foreground/50" />
                    <span className="text-foreground/85">Generate OG image</span>
                  </div>
                </div>
              </div>

              <span className="mt-1.5 block text-[9px] text-muted-foreground/70">52 tokens</span>
            </motion.div>
          </div>

          {/* Input bar */}
          <div className="border-t border-border/60 p-3">
            <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-card/60 px-3 py-2">
              <Paperclip className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="flex-1 truncate text-xs text-muted-foreground">
                Ask anything, or describe what to build…
              </span>
              <button className="grid h-7 w-7 place-items-center rounded-md bg-foreground text-background">
                <Send className="h-3 w-3" />
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
