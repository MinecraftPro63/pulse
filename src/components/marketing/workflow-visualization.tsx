'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { WORKFLOW_STEPS } from '@/lib/constants'
import { SectionHeading } from './section-heading'
import { GradientMesh } from '@/components/shared/gradient-mesh'
import { cn } from '@/lib/utils'

export function WorkflowVisualization() {
  const [activeStep, setActiveStep] = React.useState(0)

  React.useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((s) => (s + 1) % WORKFLOW_STEPS.length)
    }, 2400)
    return () => clearInterval(interval)
  }, [])

  return (
    <section
      id="workflow"
      className="relative overflow-hidden py-24 sm:py-32"
    >
      <GradientMesh variant="subtle" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Multi-agent workflows"
          title={
            <>
              Don&apos;t prompt an AI.
              <br />
              <span className="text-gradient-pulse">Direct a team of them.</span>
            </>
          }
          description="Pulse spins up specialized agents — Planner, Researcher, Builder, Reviewer, Deployer — that collaborate end-to-end. You set the goal. They handle the rest, in the open, with citations at every step."
        />

        {/* Workflow diagram */}
        <div className="mt-16 grid gap-6 lg:grid-cols-[1fr_320px]">
          {/* Steps */}
          <div className="relative">
            {/* Connecting line */}
            <div className="absolute left-7 top-7 bottom-7 w-px bg-gradient-to-b from-pulse/60 via-pulse/30 to-transparent" />

            <div className="space-y-3">
              {WORKFLOW_STEPS.map((step, i) => {
                const isActive = activeStep === i
                const isPast = activeStep > i
                return (
                  <motion.button
                    key={step.title}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    onMouseEnter={() => setActiveStep(i)}
                    onClick={() => setActiveStep(i)}
                    className={cn(
                      'group relative flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all',
                      isActive
                        ? 'border-pulse/40 bg-card shadow-[0_0_40px_-12px_color-mix(in_oklch,var(--pulse)_50%,transparent)]'
                        : 'border-border/60 bg-card/40 hover:border-border hover:bg-card/70'
                    )}
                  >
                    {/* Step icon */}
                    <div
                      className={cn(
                        'relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-xl transition-all',
                        isActive
                          ? 'bg-gradient-to-br from-pulse to-pulse-glow text-white shadow-lg'
                          : isPast
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-accent text-muted-foreground'
                      )}
                    >
                      <step.icon className="h-5 w-5" />
                      {isActive && (
                        <motion.span
                          layoutId="step-glow"
                          className="absolute -inset-1 -z-10 rounded-xl bg-pulse/30 blur-md"
                        />
                      )}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-semibold text-foreground">
                          {step.title}
                        </h3>
                        <span
                          className={cn(
                            'rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider',
                            isActive
                              ? 'bg-pulse/15 text-pulse'
                              : 'bg-accent text-muted-foreground'
                          )}
                        >
                          {step.role}
                        </span>
                      </div>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {step.description}
                      </p>
                    </div>

                    <ArrowRight
                      className={cn(
                        'h-4 w-4 shrink-0 transition-all',
                        isActive
                          ? 'text-pulse translate-x-0 opacity-100'
                          : '-translate-x-2 text-muted-foreground/40 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                      )}
                    />
                  </motion.button>
                )
              })}
            </div>
          </div>

          {/* Right side: live agent panel */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:sticky lg:top-24 lg:h-fit"
          >
            <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-card/80 p-5 backdrop-blur-xl">
              <div
                className="absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-50 blur-3xl"
                style={{
                  background:
                    'radial-gradient(circle, color-mix(in oklch, var(--pulse) 50%, transparent), transparent 70%)',
                }}
              />

              <div className="relative">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Agent activity
                  </span>
                  <span className="flex items-center gap-1.5 text-[10px] font-medium text-emerald-400">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                    Live
                  </span>
                </div>

                <motion.div
                  key={activeStep}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-3"
                >
                  <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-background/40 p-3">
                    <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-pulse to-pulse-glow">
                      {React.createElement(WORKFLOW_STEPS[activeStep].icon, {
                        className: 'h-4 w-4 text-white',
                      })}
                    </div>
                    <div>
                      <div className="text-sm font-semibold">
                        {WORKFLOW_STEPS[activeStep].role} agent
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {WORKFLOW_STEPS[activeStep].title} phase
                      </div>
                    </div>
                  </div>

                  {/* Mock activity log */}
                  <div className="space-y-1.5 font-mono text-[11px] leading-relaxed">
                    {ACTIVITY_LOGS[activeStep].map((log, j) => (
                      <motion.div
                        key={`${activeStep}-${j}`}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: 0.1 + j * 0.12 }}
                        className="flex items-start gap-2"
                      >
                        <span className="mt-0.5 text-pulse">›</span>
                        <span className="text-muted-foreground">
                          <span className="text-foreground/80">{log.label}</span>{' '}
                          {log.detail}
                        </span>
                      </motion.div>
                    ))}
                  </div>

                  {/* Progress bar */}
                  <div className="pt-2">
                    <div className="mb-1 flex items-center justify-between text-[10px] text-muted-foreground">
                      <span>Progress</span>
                      <span>{Math.round(((activeStep + 1) / WORKFLOW_STEPS.length) * 100)}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-accent">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-pulse to-pulse-glow"
                        initial={{ width: 0 }}
                        animate={{
                          width: `${((activeStep + 1) / WORKFLOW_STEPS.length) * 100}%`,
                        }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                      />
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

const ACTIVITY_LOGS: { label: string; detail: string }[][] = [
  [
    { label: 'Ingest', detail: '14 files queued for indexing' },
    { label: 'Ingest', detail: 'Notion workspace synced (327 pages)' },
    { label: 'Ingest', detail: 'Embeddings generated · 4.2k chunks' },
  ],
  [
    { label: 'Plan', detail: 'Goal decomposed into 6 tasks' },
    { label: 'Plan', detail: 'Dependencies mapped · critical path identified' },
    { label: 'Plan', detail: 'Agents assigned · budget allocated' },
  ],
  [
    { label: 'Research', detail: 'Querying knowledge base…' },
    { label: 'Research', detail: '12 sources retrieved · 4 cited' },
    { label: 'Research', detail: 'Context window primed (78k tokens)' },
  ],
  [
    { label: 'Build', detail: 'Drafting hero copy · 3 variations' },
    { label: 'Build', detail: 'Scaffolding Next.js page · 4 files' },
    { label: 'Build', detail: 'Preview deployed → pulse-pr-9f2.vercel.app' },
  ],
  [
    { label: 'Review', detail: 'Linting · type-checking · accessibility audit' },
    { label: 'Review', detail: '2 issues found · auto-fix applied' },
    { label: 'Review', detail: 'Approved · ready to merge' },
  ],
  [
    { label: 'Ship', detail: 'PR opened #284 · CI passing' },
    { label: 'Ship', detail: 'Merged to main · 1m 12s' },
    { label: 'Ship', detail: 'Production deploy complete ✓' },
  ],
]
