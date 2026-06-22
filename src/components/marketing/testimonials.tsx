'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Quote } from 'lucide-react'
import { TESTIMONIALS } from '@/lib/constants'
import { SectionHeading } from './section-heading'
import { cn } from '@/lib/utils'

export function Testimonials() {
  const [active, setActive] = React.useState(0)

  React.useEffect(() => {
    const interval = setInterval(() => {
      setActive((a) => (a + 1) % TESTIMONIALS.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const visible = [
    TESTIMONIALS[active],
    TESTIMONIALS[(active + 1) % TESTIMONIALS.length],
    TESTIMONIALS[(active + 2) % TESTIMONIALS.length],
  ]

  return (
    <section
      id="testimonials"
      className="relative overflow-hidden border-y border-border/40 bg-card/20 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Loved by builders"
          title={
            <>
              Teams ship faster
              <br />
              <span className="text-gradient-pulse">with Pulse.ai in their corner.</span>
            </>
          }
          description="From early-stage startups to public companies — Pulse.ai is the AI workspace of choice for teams that move quickly."
        />

        {/* Testimonial cards */}
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {visible.map((testimonial, i) => (
            <AnimatePresence mode="wait" key={`${testimonial.author}-${active}-${i}`}>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.6, delay: i * 0.08 }}
                className={cn(
                  'relative flex flex-col rounded-2xl border border-border/60 bg-card/60 p-6 backdrop-blur-sm',
                  i === 0 && 'md:scale-105 md:shadow-[0_0_50px_-20px_color-mix(in_oklch,var(--pulse)_50%,transparent)]'
                )}
              >
                <Quote className="mb-4 h-7 w-7 text-pulse" />
                <p className="flex-1 text-sm leading-relaxed text-foreground/90">
                  &ldquo;{testimonial.quote}&rdquo;
                </p>

                <div className="mt-6 flex items-center gap-3 border-t border-border/40 pt-4">
                  <div
                    className="grid h-10 w-10 place-items-center rounded-full text-sm font-semibold text-white shadow-md"
                    style={{
                      background:
                        'linear-gradient(135deg, var(--pulse), var(--pulse-glow))',
                    }}
                  >
                    {testimonial.initials}
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{testimonial.author}</div>
                    <div className="text-xs text-muted-foreground">
                      {testimonial.role} · {testimonial.company}
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          ))}
        </div>

        {/* Dots */}
        <div className="mt-10 flex justify-center gap-1.5">
          {TESTIMONIALS.map((_, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={cn(
                'h-1.5 rounded-full transition-all',
                i === active
                  ? 'w-6 bg-gradient-to-r from-pulse to-pulse-glow'
                  : 'w-1.5 bg-muted-foreground/40 hover:bg-muted-foreground/70'
              )}
              aria-label={`Go to testimonial ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
