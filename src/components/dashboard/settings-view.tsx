'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { User, Bell, Shield, Globe, Key, CreditCard, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

const SECTIONS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'api', label: 'API keys', icon: Key },
  { id: 'billing', label: 'Billing', icon: CreditCard },
  { id: 'workspace', label: 'Workspace', icon: Globe },
]

export function SettingsView() {
  const [active, setActive] = React.useState('profile')

  return (
    <div className="mx-auto max-w-5xl p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold">Settings</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your account, security, billing and workspace preferences.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-[200px_1fr]">
        {/* Section nav */}
        <nav className="space-y-1">
          {SECTIONS.map((section) => (
            <button
              key={section.id}
              onClick={() => setActive(section.id)}
              className={cn(
                'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                active === section.id
                  ? 'bg-accent text-foreground'
                  : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
              )}
            >
              <section.icon className="h-4 w-4" />
              {section.label}
            </button>
          ))}
        </nav>

        {/* Section content */}
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          {active === 'profile' && <ProfileSection />}
          {active === 'notifications' && <NotificationsSection />}
          {active === 'security' && <SecuritySection />}
          {active === 'api' && <ApiSection />}
          {active === 'billing' && <BillingSection />}
          {active === 'workspace' && <WorkspaceSection />}
        </motion.div>
      </div>
    </div>
  )
}

function Card({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card/40 p-5">
      <h3 className="text-sm font-semibold">{title}</h3>
      {desc && <p className="mt-1 text-xs text-muted-foreground">{desc}</p>}
      <div className="mt-4">{children}</div>
    </div>
  )
}

function Field({ label, value, type = 'text' }: { label: string; value: string; type?: string }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}</label>
      <input
        type={type}
        defaultValue={value}
        className="w-full rounded-lg border border-border/60 bg-background/60 px-3 py-2 text-sm outline-none focus:border-pulse/50"
      />
    </div>
  )
}

function Toggle({ defaultOn = false, label }: { defaultOn?: boolean; label: string }) {
  const [on, setOn] = React.useState(defaultOn)
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm text-foreground">{label}</span>
      <button
        onClick={() => setOn(!on)}
        className={cn(
          'relative h-6 w-11 rounded-full transition-colors',
          on ? 'bg-gradient-to-r from-pulse to-pulse-glow' : 'bg-accent'
        )}
      >
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className={cn(
            'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-md',
            on ? 'left-[22px]' : 'left-0.5'
          )}
        />
      </button>
    </div>
  )
}

function ProfileSection() {
  return (
    <>
      <Card title="Profile" desc="Update your personal information and avatar.">
        <div className="mb-5 flex items-center gap-4">
          <div
            className="grid h-16 w-16 place-items-center rounded-full text-lg font-semibold text-white"
            style={{
              background: 'linear-gradient(135deg, var(--pulse), var(--pulse-glow))',
            }}
          >
            PA
          </div>
          <div>
            <button className="rounded-lg border border-border/60 bg-background/60 px-3 py-1.5 text-xs font-medium hover:bg-accent">
              Upload new
            </button>
            <p className="mt-1.5 text-[10px] text-muted-foreground">PNG, JPG up to 2MB</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" value="Pulse" />
          <Field label="Last name" value="Admin" />
          <Field label="Email" value="admin@pulse.ai" type="email" />
          <Field label="Role" value="Workspace owner" />
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button className="rounded-lg border border-border/60 bg-background/60 px-4 py-2 text-xs font-medium hover:bg-accent">
            Cancel
          </button>
          <button className="rounded-lg bg-gradient-to-r from-pulse to-pulse-glow px-4 py-2 text-xs font-medium text-white shadow-lg">
            Save changes
          </button>
        </div>
      </Card>
    </>
  )
}

function NotificationsSection() {
  return (
    <Card title="Notifications" desc="Choose what we ping you about, and how.">
      <div className="divide-y divide-border/40">
        <Toggle label="Mention notifications (email + in-app)" defaultOn />
        <Toggle label="Agent task completion" defaultOn />
        <Toggle label="New file indexed in your knowledge base" defaultOn={false} />
        <Toggle label="Weekly workspace digest" defaultOn />
        <Toggle label="Security alerts (always on for owners)" defaultOn />
      </div>
    </Card>
  )
}

function SecuritySection() {
  return (
    <>
      <Card title="Password" desc="Update your password regularly to keep your account safe.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Current password" value="" type="password" />
          <div />
          <Field label="New password" value="" type="password" />
          <Field label="Confirm new password" value="" type="password" />
        </div>
        <div className="mt-4 flex justify-end">
          <button className="rounded-lg bg-gradient-to-r from-pulse to-pulse-glow px-4 py-2 text-xs font-medium text-white shadow-lg">
            Update password
          </button>
        </div>
      </Card>
      <Card title="Two-factor authentication" desc="Add an extra layer of security to your account.">
        <div className="flex items-center justify-between rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3">
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-emerald-400" />
            <span className="text-sm font-medium">2FA enabled</span>
          </div>
          <button className="rounded-lg border border-border/60 bg-background/60 px-3 py-1.5 text-xs hover:bg-accent">
            Manage
          </button>
        </div>
      </Card>
      <Card title="Active sessions" desc="Devices currently signed in to your account.">
        <div className="space-y-2">
          {[
            { device: 'MacBook Pro · Chrome', location: 'San Francisco, US', current: true },
            { device: 'iPhone 15 · Safari', location: 'San Francisco, US', current: false },
          ].map((session) => (
            <div key={session.device} className="flex items-center justify-between rounded-lg border border-border/40 bg-background/40 p-3">
              <div>
                <div className="text-sm font-medium">{session.device}</div>
                <div className="text-[10px] text-muted-foreground">{session.location}</div>
              </div>
              {session.current ? (
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                  Current
                </span>
              ) : (
                <button className="text-xs text-muted-foreground hover:text-foreground">Revoke</button>
              )}
            </div>
          ))}
        </div>
      </Card>
    </>
  )
}

function ApiSection() {
  return (
    <Card title="API keys" desc="Use these keys to access the Pulse.ai API from your code.">
      <div className="space-y-3">
        {[
          { name: 'Production', key: 'pk_live_•••••••••••••••4f2a', created: 'Mar 12, 2026' },
          { name: 'Development', key: 'pk_test_•••••••••••••••9a1b', created: 'May 02, 2026' },
        ].map((k) => (
          <div key={k.name} className="flex items-center justify-between rounded-lg border border-border/40 bg-background/40 p-3">
            <div>
              <div className="text-sm font-medium">{k.name}</div>
              <div className="mt-0.5 font-mono text-[10px] text-muted-foreground">{k.key}</div>
              <div className="mt-0.5 text-[10px] text-muted-foreground">Created {k.created}</div>
            </div>
            <div className="flex gap-1.5">
              <button className="rounded-md border border-border/60 bg-background/60 px-2.5 py-1 text-[11px] hover:bg-accent">
                Copy
              </button>
              <button className="rounded-md border border-border/60 bg-background/60 px-2.5 py-1 text-[11px] hover:bg-accent">
                Rotate
              </button>
            </div>
          </div>
        ))}
      </div>
      <button className="mt-4 rounded-lg bg-gradient-to-r from-pulse to-pulse-glow px-4 py-2 text-xs font-medium text-white shadow-lg">
        Generate new key
      </button>
    </Card>
  )
}

function BillingSection() {
  return (
    <>
      <Card title="Current plan" desc="You are on the Pro plan, billed annually.">
        <div className="rounded-xl border border-pulse/30 bg-gradient-to-br from-pulse/10 to-transparent p-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-semibold">Pro</span>
                <span className="rounded-full bg-pulse/15 px-2 py-0.5 text-[10px] font-medium text-pulse">
                  Active
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">$19/mo · billed annually ($228/yr)</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-semibold">$228</div>
              <div className="text-[10px] text-muted-foreground">/ year</div>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button className="flex-1 rounded-lg bg-gradient-to-r from-pulse to-pulse-glow py-2 text-xs font-medium text-white shadow-lg">
              Upgrade to Enterprise
            </button>
            <button className="rounded-lg border border-border/60 bg-background/60 px-4 py-2 text-xs font-medium hover:bg-accent">
              Manage
            </button>
          </div>
        </div>
      </Card>
      <Card title="Usage this month" desc="Resets on the 1st of each month.">
        <div className="space-y-3">
          {[
            { label: 'AI messages', used: 1240, total: 'Unlimited', pct: 0 },
            { label: 'Image generations', used: 720, total: 1000, pct: 72 },
            { label: 'File storage', used: 24, total: 100, pct: 24, unit: 'GB' },
            { label: 'Connected sources', used: 14, total: 25, pct: 56 },
          ].map((u) => (
            <div key={u.label}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{u.label}</span>
                <span className="font-medium">
                  {u.used.toLocaleString()}
                  {u.unit ? ` ${u.unit}` : ''} / {typeof u.total === 'number' ? u.total.toLocaleString() : u.total}
                  {u.unit && typeof u.total === 'number' ? ` ${u.unit}` : ''}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-accent">
                <div
                  className={cn(
                    'h-full rounded-full',
                    u.pct > 80 ? 'bg-amber-500' : 'bg-gradient-to-r from-pulse to-pulse-glow'
                  )}
                  style={{ width: u.pct ? `${u.pct}%` : '8%' }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </>
  )
}

function WorkspaceSection() {
  return (
    <Card title="Workspace" desc="Manage your team workspace settings.">
      <div className="grid gap-4">
        <Field label="Workspace name" value="Pulse.ai HQ" />
        <Field label="Workspace URL" value="app.pulse.ai/pulse-hq" />
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Default model</label>
          <select className="w-full rounded-lg border border-border/60 bg-background/60 px-3 py-2 text-sm outline-none focus:border-pulse/50">
            <option>GPT-class (recommended)</option>
            <option>Claude-class</option>
            <option>Gemini-class</option>
            <option>Auto-route (smart)</option>
          </select>
        </div>
        <div className="divide-y divide-border/40">
          <Toggle label="Allow members to invite others" defaultOn={false} />
          <Toggle label="Require SSO for all members" defaultOn />
          <Toggle label="Auto-archive chats after 30 days" defaultOn={false} />
        </div>
      </div>
    </Card>
  )
}
