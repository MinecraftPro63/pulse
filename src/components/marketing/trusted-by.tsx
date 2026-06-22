'use client'

import { motion } from 'framer-motion'
import { TRUSTED_BY } from '@/lib/constants'

export function TrustedBy() {
  return (
    <section className="relative border-y border-border/40 bg-card/20 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-8 text-center text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground"
        >
          Trusted by fast-moving teams at
        </motion.p>

        <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]">
          <div className="marquee-track flex w-max items-center gap-12 pr-12">
            {[...TRUSTED_BY, ...TRUSTED_BY, ...TRUSTED_BY].map((company, i) => (
              <div
                key={`${company.name}-${i}`}
                className="flex shrink-0 items-center gap-2 opacity-60 transition-opacity hover:opacity-100"
              >
                <div
                  className="grid h-7 w-7 place-items-center rounded-md border border-border/60 bg-card/40 text-xs font-bold text-muted-foreground"
                  aria-hidden
                >
                  {company.name.charAt(0)}
                </div>
                <span className="text-lg font-semibold tracking-tight text-muted-foreground">
                  {company.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
