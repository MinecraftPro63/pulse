'use client'

import * as React from 'react'
import { motion, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion'
import { ArrowRight, Sparkles, MessageSquare, FileUp, Globe, Paperclip, Send, Search, Plus } from 'lucide-react'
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
            className="group relative h-12 overflow-hidden bg-gradient-to-r from-pulse to-pulse-glow px-7 text-base text-white shadow-[0_0_36px_-8px_color-mix(in_oklch,var(--pulse)_75%,transparent)] hover:shadow-[0_0_48px_-4px_color-mix(in_oklch,var(--pulse)_90%,transparent)]"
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
              <Sparkles className="mr-2 h-4 w-4 text-pulse" />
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
          <span className="h-1.5 w-1.5 rounded-full bg-pulse" />
          app.pulse.ai/chat
        </div>
      </div>

      {/* Body: sidebar + main */}
      <div className="flex h-[480px] sm:h-[520px]">
        {/* Sidebar */}
        <aside className="hidden w-[220px] flex-col border-r border-border/60 bg-sidebar/40 p-3 md:flex">
          <div className="flex items-center gap-2 px-2 py-2">
            <div
              className="grid h-7 w-7 place-items-center rounded-lg"
              style={{
                background:
                  'linear-gradient(135deg, var(--pulse), var(--pulse-glow))',
              }}
            >
              <span className="text-xs font-bold text-white">P</span>
            </div>
            <span className="text-sm font-semibold">Pulse.ai</span>
          </div>

          <button className="mt-3 flex items-center gap-2 rounded-lg bg-gradient-to-r from-pulse to-pulse-glow px-3 py-2 text-xs font-medium text-white shadow-lg">
            <Plus className="h-3.5 w-3.5" />
            New chat
          </button>

          <div className="mt-4 space-y-0.5">
            <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
              Recent
            </div>
            {[
              'Q3 product launch',
              'Refactor auth middleware',
              'Marketing site copy v3',
              'Customer interview synthesis',
              'Database schema review',
            ].map((title, i) => (
              <button
                key={i}
                className={cn(
                  'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs',
                  i === 0
                    ? 'bg-accent text-foreground'
                    : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                )}
              >
                <MessageSquare className="h-3 w-3 shrink-0" />
                <span className="truncate">{title}</span>
              </button>
            ))}
          </div>

          <div className="mt-auto space-y-1">
            {[
              { icon: FileUp, label: 'Files' },
              { icon: Search, label: 'Search' },
              { icon: Globe, label: 'Generate' },
            ].map(({ icon: Icon, label }) => (
              <button
                key={label}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-muted-foreground hover:bg-accent/50 hover:text-foreground"
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>
        </aside>

        {/* Main chat area */}
        <main className="flex flex-1 flex-col bg-background/30">
          {/* Top bar */}
          <div className="flex items-center justify-between border-b border-border/60 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Q3 product launch plan</span>
              <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] text-muted-foreground">
                4 agents
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="hidden sm:inline">GPT-class</span>
              <div className="h-6 w-6 rounded-full bg-gradient-to-br from-pulse to-pulse-glow" />
            </div>
          </div>

          {/* Chat content */}
          <div className="flex-1 space-y-3 overflow-hidden p-4">
            {/* User message */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.7 }}
              className="ml-auto max-w-[80%] rounded-2xl rounded-tr-sm bg-gradient-to-br from-pulse to-pulse-glow px-4 py-2.5 text-xs text-white shadow-lg"
            >
              Draft the launch sequence for the agent SDK. I need hero copy, three
              feature bullets and a Next.js scaffold.
            </motion.div>

            {/* Assistant message */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.95 }}
              className="max-w-[88%] space-y-2"
            >
              <div className="flex items-center gap-2">
                <div className="grid h-5 w-5 place-items-center rounded-md bg-gradient-to-br from-pulse to-pulse-glow text-[10px] font-bold text-white">
                  P
                </div>
                <span className="text-[10px] font-medium text-muted-foreground">
                  Pulse · Planner
                </span>
              </div>
              <div className="rounded-2xl rounded-tl-sm border border-border/60 bg-card/80 px-4 py-3 text-xs leading-relaxed">
                On it. I&apos;ve drafted three headline options and queued the Builder
                agent to scaffold the Next.js page. Here&apos;s option 2 — the strongest
                based on your brand voice guide:
                <div className="mt-2 rounded-lg border border-border/50 bg-background/60 p-2.5 font-mono text-[11px] text-foreground">
                  &quot;One SDK. Every model. Production-ready.&quot;
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-pulse/15 px-2 py-0.5 text-[9px] font-medium text-pulse">
                    notion://brand-voice
                  </span>
                  <span className="rounded-full bg-pulse/15 px-2 py-0.5 text-[9px] font-medium text-pulse">
                    gdocs://q3-positioning
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Mini agent workflow strip */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 1.15 }}
              className="flex items-center gap-1.5 rounded-xl border border-border/50 bg-card/40 px-3 py-2"
            >
              {[
                { label: 'Plan', done: true },
                { label: 'Research', done: true },
                { label: 'Build', done: false, active: true },
                { label: 'Review', done: false },
                { label: 'Ship', done: false },
              ].map((step, i) => (
                <React.Fragment key={step.label}>
                  <div
                    className={cn(
                      'flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[9px] font-medium',
                      step.active
                        ? 'bg-pulse/20 text-pulse'
                        : step.done
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'text-muted-foreground/60'
                    )}
                  >
                    {step.active && (
                      <span className="h-1 w-1 animate-pulse rounded-full bg-pulse" />
                    )}
                    {step.label}
                  </div>
                  {i < 4 && (
                    <div className="h-px w-3 bg-border/60" />
                  )}
                </React.Fragment>
              ))}
            </motion.div>
          </div>

          {/* Input bar */}
          <div className="border-t border-border/60 p-3">
            <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-card/60 px-3 py-2">
              <Paperclip className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="flex-1 truncate text-xs text-muted-foreground">
                Ask anything, or describe what to build…
              </span>
              <button className="grid h-7 w-7 place-items-center rounded-md bg-gradient-to-r from-pulse to-pulse-glow text-white">
                <Send className="h-3 w-3" />
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
