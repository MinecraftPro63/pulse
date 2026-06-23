'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { User, Bell, Shield, Globe, Key, CreditCard, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

const SECTIONS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'ai-models', label: 'AI Models', icon: Key },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'billing', label: 'Billing', icon: CreditCard },
  { id: 'workspace', label: 'Workspace', icon: Globe },
  { id: 'danger', label: 'Danger Zone', icon: Shield },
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
          {active === 'ai-models' && <AIModelsSection />}
          {active === 'notifications' && <NotificationsSection />}
          {active === 'security' && <SecuritySection />}
          {active === 'api' && <ApiSection />}
          {active === 'billing' && <BillingSection />}
          {active === 'workspace' && <WorkspaceSection />}
          {active === 'danger' && <DangerZoneSection />}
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
        className="w-full rounded-lg border border-border/60 bg-background/60 px-3 py-2 text-sm outline-none focus:border-border/60"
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
          on ? 'bg-foreground' : 'bg-accent'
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
  const [profile, setProfile] = React.useState<{
    firstName: string
    lastName: string
    nickname: string
    email: string
  } | null>(null)
  const [saving, setSaving] = React.useState(false)
  const [saved, setSaved] = React.useState(false)

  React.useEffect(() => {
    fetch('/api/settings')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.settings) {
          setProfile({
            firstName: data.settings.firstName || '',
            lastName: data.settings.lastName || '',
            nickname: data.settings.nickname || '',
            email: data.settings.email || '',
          })
        }
      })
  }, [])

  const save = async () => {
    if (!profile) return
    setSaving(true)
    setSaved(false)
    try {
      await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: profile.firstName,
          lastName: profile.lastName,
          nickname: profile.nickname,
        }),
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } finally {
      setSaving(false)
    }
  }

  if (!profile) {
    return (
      <Card title="Profile" desc="Loading…">
        <div className="h-32 animate-pulse rounded-lg bg-accent/30" />
      </Card>
    )
  }

  const initials = (profile.firstName[0] || '') + (profile.lastName[0] || '')

  return (
    <Card title="Profile" desc="Update your personal information and avatar.">
      <div className="mb-5 flex items-center gap-4">
        <div
          className="grid h-16 w-16 place-items-center rounded-full text-lg font-semibold text-background"
          style={{ background: 'var(--foreground)' }}
        >
          {initials || 'U'}
        </div>
        <div>
          <button className="rounded-lg border border-border/60 bg-background/60 px-3 py-1.5 text-xs font-medium hover:bg-accent">
            Upload new
          </button>
          <p className="mt-1.5 text-[10px] text-muted-foreground">PNG, JPG up to 2MB</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">First name</label>
          <input
            type="text"
            value={profile.firstName}
            onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
            className="w-full rounded-lg border border-border/60 bg-background/60 px-3 py-2 text-sm outline-none focus:border-foreground/30"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Last name</label>
          <input
            type="text"
            value={profile.lastName}
            onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
            className="w-full rounded-lg border border-border/60 bg-background/60 px-3 py-2 text-sm outline-none focus:border-foreground/30"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Nickname</label>
          <input
            type="text"
            value={profile.nickname}
            onChange={(e) => setProfile({ ...profile, nickname: e.target.value })}
            className="w-full rounded-lg border border-border/60 bg-background/60 px-3 py-2 text-sm outline-none focus:border-foreground/30"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Email</label>
          <input
            type="email"
            value={profile.email}
            disabled
            className="w-full rounded-lg border border-border/60 bg-background/30 px-3 py-2 text-sm outline-none opacity-60"
          />
        </div>
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">
        Nickname is what the AI will call you in chats.
      </p>
      <div className="mt-4 flex items-center justify-end gap-3">
        {saved && (
          <span className="flex items-center gap-1 text-xs text-foreground">
            <Check className="h-3.5 w-3.5" />
            Saved
          </span>
        )}
        <button
          onClick={save}
          disabled={saving}
          className="rounded-lg bg-foreground px-4 py-2 text-xs font-medium text-background shadow-lg transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </Card>
  )
}

function AIModelsSection() {
  const [claudeKey, setClaudeKey] = React.useState('')
  const [openaiKey, setOpenaiKey] = React.useState('')
  const [geminiKey, setGeminiKey] = React.useState('')
  const [systemPrompt, setSystemPrompt] = React.useState('')
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [saved, setSaved] = React.useState(false)
  const [editing, setEditing] = React.useState<Record<string, boolean>>({})

  React.useEffect(() => {
    fetch('/api/settings')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.settings) {
          setClaudeKey(data.settings.claudeApiKey || '')
          setOpenaiKey(data.settings.openaiApiKey || '')
          setGeminiKey(data.settings.geminiApiKey || '')
          setSystemPrompt(data.settings.systemPrompt || '')
        }
      })
      .finally(() => setLoading(false))
  }, [])

  const save = async () => {
    setSaving(true)
    setSaved(false)
    try {
      await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          // Only send keys that are being edited (not masked values)
          claudeApiKey: editing.claude ? claudeKey : null,
          openaiApiKey: editing.openai ? openaiKey : null,
          geminiApiKey: editing.gemini ? geminiKey : null,
          systemPrompt,
        }),
      })
      setSaved(true)
      setEditing({})
      // Re-fetch to get masked values
      const res = await fetch('/api/settings')
      const data = await res.json()
      if (data?.settings) {
        setClaudeKey(data.settings.claudeApiKey || '')
        setOpenaiKey(data.settings.openaiApiKey || '')
        setGeminiKey(data.settings.geminiApiKey || '')
      }
      setTimeout(() => setSaved(false), 2000)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <Card title="AI Models" desc="Loading…">
        <div className="h-32 animate-pulse rounded-lg bg-accent/30" />
      </Card>
    )
  }

  return (
    <>
      <Card title="API Keys" desc="Bring your own keys for Claude, ChatGPT, and Gemini. Keys are stored securely and used to power your AI chats.">
        <div className="space-y-4">
          {/* Claude */}
          <ApiKeyField
            label="Claude API Key"
            placeholder="sk-ant-..."
            value={claudeKey}
            onChange={setClaudeKey}
            editing={editing.claude}
            onEdit={() => setEditing((p) => ({ ...p, claude: true }))}
            hint="Get from console.anthropic.com → API Keys"
          />
          {/* OpenAI */}
          <ApiKeyField
            label="OpenAI API Key"
            placeholder="sk-..."
            value={openaiKey}
            onChange={setOpenaiKey}
            editing={editing.openai}
            onEdit={() => setEditing((p) => ({ ...p, openai: true }))}
            hint="Get from platform.openai.com → API Keys"
          />
          {/* Gemini */}
          <ApiKeyField
            label="Gemini API Key"
            placeholder="AIza..."
            value={geminiKey}
            onChange={setGeminiKey}
            editing={editing.gemini}
            onEdit={() => setEditing((p) => ({ ...p, gemini: true }))}
            hint="Get from aistudio.google.com → API Key"
          />
        </div>
      </Card>

      <Card title="System Prompt" desc="This prompt is sent at the start of every chat. Use it to set the AI's personality, output style, or instructions for generating websites.">
        <textarea
          value={systemPrompt}
          onChange={(e) => setSystemPrompt(e.target.value)}
          placeholder="e.g. You are an expert web developer. When generating websites, use a dark theme with a black-and-white color palette, minimal design, Inter font, and Framer Motion for animations. Always include responsive layouts and clean typography."
          className="min-h-[140px] w-full resize-y rounded-lg border border-border/60 bg-background/60 p-3 text-sm outline-none focus:border-foreground/30"
        />
        <p className="mt-2 text-[11px] text-muted-foreground">
          Tip: Specify design tokens, color palettes, fonts, and layout preferences here to control how generated websites look.
        </p>
      </Card>

      <div className="flex items-center gap-3">
        <button
          onClick={save}
          disabled={saving}
          className="flex items-center gap-2 rounded-lg bg-foreground px-4 py-2 text-xs font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save changes'}
        </button>
        {saved && (
          <span className="flex items-center gap-1 text-xs text-foreground">
            <Check className="h-3.5 w-3.5" />
            Saved
          </span>
        )}
      </div>
    </>
  )
}

function ApiKeyField({
  label,
  placeholder,
  value,
  onChange,
  editing,
  onEdit,
  hint,
}: {
  label: string
  placeholder: string
  value: string
  onChange: (v: string) => void
  editing: boolean
  onEdit: () => void
  hint: string
}) {
  const isSet = Boolean(value) && !value.startsWith('••••')
  const isMasked = value.startsWith('••••')

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label className="text-xs font-medium text-muted-foreground">{label}</label>
        {isMasked && (
          <button
            onClick={onEdit}
            className="text-[10px] text-muted-foreground underline hover:text-foreground"
          >
            Edit
          </button>
        )}
      </div>
      <input
        type="password"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={isMasked && !editing}
        className="w-full rounded-lg border border-border/60 bg-background/60 px-3 py-2 text-sm outline-none focus:border-foreground/30 disabled:opacity-60"
      />
      <p className="mt-1 text-[10px] text-muted-foreground/70">{hint}</p>
    </div>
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
          <button className="rounded-lg bg-foreground px-4 py-2 text-xs font-medium text-background shadow-lg">
            Update password
          </button>
        </div>
      </Card>
      <Card title="Two-factor authentication" desc="Add an extra layer of security to your account.">
        <div className="flex items-center justify-between rounded-lg border border-foreground/30 bg-foreground/5 p-3">
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-foreground" />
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
                <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-medium text-foreground">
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
      <button className="mt-4 rounded-lg bg-foreground px-4 py-2 text-xs font-medium text-background shadow-lg">
        Generate new key
      </button>
    </Card>
  )
}

function BillingSection() {
  return (
    <>
      <Card title="Current plan" desc="You are on the Pro plan, billed annually.">
        <div className="rounded-xl border border-border/60 bg-gradient-to-br from-foreground/5 to-transparent p-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-semibold">Pro</span>
                <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-medium text-foreground">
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
            <button className="flex-1 rounded-lg bg-foreground py-2 text-xs font-medium text-background shadow-lg">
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
                    u.pct > 80 ? 'bg-foreground/60' : 'bg-foreground'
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
          <select className="w-full rounded-lg border border-border/60 bg-background/60 px-3 py-2 text-sm outline-none focus:border-border/60">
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
          <Toggle label="Show tokens used per message" defaultOn={true} />
        </div>
      </div>
    </Card>
  )
}

function DangerZoneSection() {
  const [confirming, setConfirming] = React.useState(false)
  const [confirmText, setConfirmText] = React.useState('')
  const [deleting, setDeleting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const expectedText = 'DELETE'

  const deleteAccount = async () => {
    if (confirmText !== expectedText) {
      setError(`Type "${expectedText}" to confirm`)
      return
    }
    setDeleting(true)
    setError(null)
    try {
      const response = await fetch('/api/auth/account', { method: 'DELETE' })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to delete account')
      }
      // Redirect to login page — the session cookie is cleared by the API
      window.location.href = '/'
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete account')
      setDeleting(false)
    }
  }

  return (
    <Card title="Danger Zone" desc="Irreversible and destructive actions. Proceed with caution.">
      <div className="rounded-lg border border-foreground/20 bg-foreground/5 p-4">
        <h4 className="text-sm font-semibold text-foreground">Delete account</h4>
        <p className="mt-1 text-xs text-muted-foreground">
          Permanently delete your account and all associated data — chats, messages,
          settings, and API keys. This action cannot be undone. Your uploaded files
          in R2 will remain unless you delete them manually.
        </p>

        {!confirming ? (
          <button
            onClick={() => setConfirming(true)}
            className="mt-4 rounded-lg border border-foreground/30 px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-foreground hover:text-background"
          >
            Delete account
          </button>
        ) : (
          <div className="mt-4 space-y-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Type <span className="font-mono font-bold text-foreground">{expectedText}</span> to confirm
              </label>
              <input
                type="text"
                value={confirmText}
                onChange={(e) => {
                  setConfirmText(e.target.value)
                  setError(null)
                }}
                placeholder={expectedText}
                className="w-full rounded-lg border border-border/60 bg-background/60 px-3 py-2 text-sm outline-none focus:border-foreground/30"
                autoFocus
              />
            </div>
            {error && (
              <p className="text-xs text-foreground">{error}</p>
            )}
            <div className="flex items-center gap-2">
              <button
                onClick={deleteAccount}
                disabled={deleting}
                className="rounded-lg bg-foreground px-4 py-2 text-xs font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {deleting ? 'Deleting…' : `Permanently delete my account`}
              </button>
              <button
                onClick={() => {
                  setConfirming(false)
                  setConfirmText('')
                  setError(null)
                }}
                className="rounded-lg border border-border/60 bg-background/60 px-4 py-2 text-xs font-medium hover:bg-accent"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}
