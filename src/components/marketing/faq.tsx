'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus } from 'lucide-react'
import { FAQ_ITEMS } from '@/lib/constants'
import { SectionHeading } from './section-heading'
import { cn } from '@/lib/utils'

export function FAQ() {
  const [open, setOpen] = React.useState<number | null>(0)

  return (
    <section id="faq" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="FAQ"
          title={
            <>
              Questions, answered.
              <br />
              <span className="text-gradient-pulse">No marketing fluff.</span>
            </>
          }
        />

        <div className="mt-12 space-y-3">
          {FAQ_ITEMS.map((item, i) => {
            const isOpen = open === i
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
                className={cn(
                  'overflow-hidden rounded-2xl border transition-colors',
                  isOpen
                    ? 'border-pulse/40 bg-card'
                    : 'border-border/60 bg-card/40 hover:border-border'
                )}
              >
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left"
                >
                  <span
                    className={cn(
                      'text-base font-medium transition-colors',
                      isOpen ? 'text-foreground' : 'text-foreground/90'
                    )}
                  >
                    {item.question}
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.2 }}
                    className={cn(
                      'grid h-7 w-7 shrink-0 place-items-center rounded-full',
                      isOpen
                        ? 'bg-gradient-to-br from-pulse to-pulse-glow text-white'
                        : 'bg-accent text-muted-foreground'
                    )}
                  >
                    <Plus className="h-4 w-4" />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <p className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-10 rounded-2xl border border-border/60 bg-card/40 p-6 text-center"
        >
          <p className="text-base font-medium">Still have questions?</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Talk to a real human — usually replies within an hour.
          </p>
          <a
            href="#"
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-pulse to-pulse-glow px-4 py-2 text-sm font-medium text-white shadow-lg"
          >
            Contact sales
          </a>
        </motion.div>
      </div>
    </section>
  )
}
