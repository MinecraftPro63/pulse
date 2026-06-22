'use client'

import { motion } from 'framer-motion'
import { FEATURES } from '@/lib/constants'
import { SectionHeading } from './section-heading'
import { cn } from '@/lib/utils'

const ACCENT_STYLES: Record<string, { bg: string; ring: string; text: string }> = {
  pulse: {
    bg: 'bg-accent',
    ring: 'ring-border/60',
    text: 'text-foreground',
  },
  blue: {
    bg: 'bg-accent/80',
    ring: 'ring-border/60',
    text: 'text-foreground/90',
  },
  cyan: {
    bg: 'bg-accent/60',
    ring: 'ring-border/60',
    text: 'text-foreground/80',
  },
  green: {
    bg: 'bg-accent/40',
    ring: 'ring-border/60',
    text: 'text-foreground/70',
  },
}

const SPAN_CLASSES: Record<string, string> = {
  sm: 'sm:col-span-2 lg:col-span-3',
  md: 'sm:col-span-2 lg:col-span-4',
  lg: 'sm:col-span-2 lg:col-span-6',
}

export function FeaturesGrid() {
  return (
    <section id="features" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Capabilities"
          title={
            <>
              Every tool your team needs.
              <br />
              <span className="text-gradient-pulse">In one intelligent workspace.</span>
            </>
          }
          description="Pulse.ai replaces the patchwork of chat apps, search tools, file managers, code assistants and project trackers with a single, unified surface — all powered by your knowledge."
        />

        <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-4 lg:grid-cols-12">
          {FEATURES.map((feature, i) => {
            const accent = ACCENT_STYLES[feature.accent ?? 'pulse']
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{
                  duration: 0.6,
                  delay: (i % 3) * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={cn('bento-card group p-6', SPAN_CLASSES[feature.span ?? 'md'])}
              >
                {/* Icon */}
                <div
                  className={cn(
                    'mb-5 grid h-11 w-11 place-items-center rounded-xl ring-1 transition-transform duration-300 group-hover:scale-110',
                    accent.bg,
                    accent.ring
                  )}
                >
                  <feature.icon className={cn('h-5 w-5', accent.text)} />
                </div>

                {/* Title + description */}
                <h3 className="mb-2 text-lg font-semibold text-foreground">
                  {feature.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>

                {/* Hover glow accent */}
                <div
                  className={cn(
                    'pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-60',
                    accent.bg
                  )}
                />
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
