'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Github, Twitter, Linkedin, Send } from 'lucide-react'
import { FOOTER_SECTIONS } from '@/lib/constants'
import { Logo } from '@/components/shared/logo'
import { GradientMesh } from '@/components/shared/gradient-mesh'
import { Button } from '@/components/ui/button'

interface FooterProps {
  onLaunchApp: () => void
}

export function Footer({ onLaunchApp }: FooterProps) {
  const [email, setEmail] = React.useState('')
  const [subscribed, setSubscribed] = React.useState(false)

  const subscribe = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setSubscribed(true)
    setEmail('')
    setTimeout(() => setSubscribed(false), 3000)
  }

  return (
    <footer className="relative overflow-hidden border-t border-border/60">
      <GradientMesh variant="footer" />

      {/* CTA banner */}
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7 }}
          className="relative -mt-px overflow-hidden rounded-3xl border border-border/60 bg-card/60 p-10 backdrop-blur-xl sm:p-16"
        >
          <div
            className="absolute -right-20 -top-20 h-64 w-64 rounded-full opacity-50 blur-3xl"
            style={{
              background:
                'radial-gradient(circle, color-mix(in oklch, var(--pulse) 50%, transparent), transparent 70%)',
            }}
          />
          <div className="relative mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Ready to put your team&apos;s intelligence
              <br />
              <span className="text-gradient-pulse">on autopilot?</span>
            </h2>
            <p className="mt-4 text-base text-muted-foreground">
              Start free in under two minutes. No credit card required. Cancel anytime.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button
                size="lg"
                onClick={onLaunchApp}
                className="group relative h-12 overflow-hidden bg-gradient-to-r from-pulse to-pulse-glow px-7 text-base text-white shadow-[0_0_36px_-8px_color-mix(in_oklch,var(--pulse)_75%,transparent)]"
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
                className="h-12 border-border/70 px-7 text-base"
              >
                <a href="#pricing">View pricing</a>
              </Button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Footer body */}
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_2.5fr]">
          {/* Brand + newsletter */}
          <div className="space-y-6">
            <Logo size="lg" />
            <p className="max-w-sm text-sm text-muted-foreground">
              The AI workspace that thinks with you. Chat, generate, search and ship — all
              in one place.
            </p>

            <form onSubmit={subscribe} className="max-w-sm">
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Stay in the loop
              </label>
              <div className="flex items-center gap-2 rounded-lg border border-border/60 bg-background/60 p-1.5">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-muted-foreground"
                />
                <button
                  type="submit"
                  className="grid h-8 w-8 place-items-center rounded-md bg-gradient-to-r from-pulse to-pulse-glow text-white"
                  aria-label="Subscribe"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
              {subscribed && (
                <motion.p
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 text-xs text-emerald-400"
                >
                  ✓ You&apos;re on the list. Welcome to the pulse.
                </motion.p>
              )}
            </form>

            {/* Social */}
            <div className="flex items-center gap-2">
              {[Twitter, Github, Linkedin].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="grid h-9 w-9 place-items-center rounded-lg border border-border/60 bg-card/40 text-muted-foreground transition-all hover:border-pulse/50 hover:text-pulse"
                  aria-label="Social link"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {FOOTER_SECTIONS.map((section) => (
              <div key={section.title}>
                <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-foreground">
                  {section.title}
                </h3>
                <ul className="space-y-2.5">
                  {section.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border/40 pt-6 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Pulse.ai, Inc. All rights reserved.
          </p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              All systems operational
            </span>
            <span className="text-border">·</span>
            <span>SOC 2 Type II</span>
            <span className="text-border">·</span>
            <span>GDPR</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
