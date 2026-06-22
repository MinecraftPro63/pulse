'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Check, Sparkles } from 'lucide-react'
import { PRICING_TIERS } from '@/lib/constants'
import { SectionHeading } from './section-heading'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function Pricing() {
  const [annual, setAnnual] = React.useState(true)

  return (
    <section id="pricing" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Pricing"
          title={
            <>
              Plans that scale with your ambition.
              <br />
              <span className="text-gradient-pulse">Not your friction.</span>
            </>
          }
          description="Start free. Upgrade when you&apos;re ready. Cancel anytime. No hidden fees, no per-seat surprises."
        />

        {/* Billing toggle */}
        <div className="mt-10 flex items-center justify-center gap-3">
          <span
            className={cn(
              'text-sm transition-colors',
              !annual ? 'text-foreground' : 'text-muted-foreground'
            )}
          >
            Monthly
          </span>
          <button
            onClick={() => setAnnual(!annual)}
            className={cn(
              'relative h-7 w-12 rounded-full transition-colors',
              annual ? 'bg-gradient-to-r from-pulse to-pulse-glow' : 'bg-accent'
            )}
            aria-label="Toggle billing period"
          >
            <motion.span
              layout
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className={cn(
                'absolute top-1 h-5 w-5 rounded-full bg-white shadow-md',
                annual ? 'left-6' : 'left-1'
              )}
            />
          </button>
          <span
            className={cn(
              'text-sm transition-colors',
              annual ? 'text-foreground' : 'text-muted-foreground'
            )}
          >
            Annual
            <span className="ml-2 rounded-full bg-pulse/15 px-2 py-0.5 text-[10px] font-medium text-pulse">
              Save 20%
            </span>
          </span>
        </div>

        {/* Tiers */}
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {PRICING_TIERS.map((tier, i) => {
            const price = annual ? tier.annual : tier.monthly
            const isCustom = tier.name === 'Enterprise'
            const isHighlight = tier.highlight

            return (
              <motion.div
                key={tier.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className={cn(
                  'relative flex flex-col rounded-2xl border p-7',
                  isHighlight
                    ? 'border-pulse/50 bg-card shadow-[0_0_60px_-20px_color-mix(in_oklch,var(--pulse)_60%,transparent)]'
                    : 'border-border/60 bg-card/40'
                )}
              >
                {tier.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-pulse to-pulse-glow px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white shadow-lg">
                    {tier.badge}
                  </div>
                )}

                {/* Tier header */}
                <div className="mb-5">
                  <h3 className="text-xl font-semibold text-foreground">{tier.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{tier.tagline}</p>
                </div>

                {/* Price */}
                <div className="mb-6 flex items-baseline gap-1">
                  {isCustom ? (
                    <span className="text-4xl font-semibold">Custom</span>
                  ) : (
                    <>
                      <span className="text-4xl font-semibold">${price}</span>
                      <span className="text-sm text-muted-foreground">/mo</span>
                    </>
                  )}
                </div>
                {!isCustom && annual && tier.annual > 0 && (
                  <p className="-mt-4 mb-4 text-xs text-muted-foreground">
                    Billed annually (${tier.annual * 12}/yr)
                  </p>
                )}
                {!isCustom && !annual && tier.monthly > 0 && (
                  <p className="-mt-4 mb-4 text-xs text-muted-foreground">
                    Billed monthly
                  </p>
                )}
                {(isCustom || (annual ? tier.annual : tier.monthly) === 0) && (
                  <div className="mb-4" />
                )}

                {/* CTA */}
                <Button
                  className={cn(
                    'mb-6 w-full',
                    isHighlight
                      ? 'bg-gradient-to-r from-pulse to-pulse-glow text-white shadow-lg'
                      : ''
                  )}
                  variant={isHighlight ? 'default' : 'outline'}
                >
                  {isHighlight && <Sparkles className="mr-1.5 h-4 w-4" />}
                  {tier.cta}
                </Button>

                {/* Features */}
                <ul className="space-y-3">
                  {tier.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-sm text-muted-foreground"
                    >
                      <span
                        className={cn(
                          'mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full',
                          feat.startsWith('Everything')
                            ? 'bg-foreground/10'
                            : 'bg-pulse/15'
                        )}
                      >
                        <Check
                          className={cn(
                            'h-2.5 w-2.5',
                            feat.startsWith('Everything')
                              ? 'text-foreground'
                              : 'text-pulse'
                          )}
                        />
                      </span>
                      <span className={cn(feat.startsWith('Everything') && 'font-medium text-foreground')}>
                        {feat}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Highlight glow */}
                {isHighlight && (
                  <div
                    className="pointer-events-none absolute -inset-px -z-10 rounded-2xl opacity-50 blur-2xl"
                    style={{
                      background:
                        'radial-gradient(ellipse at top, color-mix(in oklch, var(--pulse) 30%, transparent), transparent 60%)',
                    }}
                  />
                )}
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
