'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Plus, Search, Bell, Settings as SettingsIcon, ChevronLeft, X, MessageSquare, Pin, LogOut } from 'lucide-react'
import { DASHBOARD_NAV, CHAT_THREADS, type ChatThread } from '@/lib/constants'
import { Logo } from '@/components/shared/logo'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface SidebarProps {
  active: string
  activeThread: string
  onNavigate: (id: string) => void
  onThreadSelect: (threadId: string) => void
  onNewChat: () => void
  onExit: () => void
  mobileOpen: boolean
  onMobileOpenChange: (open: boolean) => void
}

export function Sidebar({
  active,
  activeThread,
  onNavigate,
  onThreadSelect,
  onNewChat,
  onExit,
  mobileOpen,
  onMobileOpenChange,
}: SidebarProps) {
  const pinnedThreads = CHAT_THREADS.filter((t) => t.pinned)
  const recentThreads = CHAT_THREADS.filter((t) => !t.pinned)

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={() => onMobileOpenChange(false)}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border/60 bg-sidebar/60 backdrop-blur-xl transition-transform lg:static lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Header — Logo + small New chat icon */}
        <div className="flex h-14 items-center justify-between border-b border-border/60 px-3">
          <button
            onClick={() => onNavigate('chat')}
            className="flex items-center"
            aria-label="Go to chat"
          >
            <Logo size="sm" />
          </button>
          <div className="flex items-center gap-0.5">
            <button
              onClick={onNewChat}
              className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              aria-label="New chat"
              title="New chat"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              onClick={() => onMobileOpenChange(false)}
              className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-accent lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Workspace nav (no AI Chat, no Settings — chat is default, settings is in profile) */}
        <nav className="space-y-0.5 px-2 py-2">
          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
            Workspace
          </div>
          {DASHBOARD_NAV.map((item) => {
            const isActive = active === item.id
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id)
                  onMobileOpenChange(false)
                }}
                className={cn(
                  'group relative flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] font-medium transition-colors',
                  isActive
                    ? 'bg-accent text-foreground'
                    : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                )}
              >
                <item.icon className="h-3.5 w-3.5 shrink-0" />
                <span className="flex-1 text-left">{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Pinned chats */}
        <div className="px-2 pt-2">
          <div className="flex items-center justify-between px-2 py-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
              Pinned
            </span>
            <Pin className="h-2.5 w-2.5 text-muted-foreground/50" />
          </div>
          <div className="space-y-0.5">
            {pinnedThreads.map((thread) => (
              <ThreadButton
                key={thread.id}
                thread={thread}
                active={active === 'chat' && activeThread === thread.id}
                onClick={() => {
                  onThreadSelect(thread.id)
                  onMobileOpenChange(false)
                }}
              />
            ))}
          </div>
        </div>

        {/* Recent chats (scrollable) */}
        <div className="flex min-h-0 flex-1 flex-col px-2 pt-2">
          <div className="px-2 py-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
              Recent
            </span>
          </div>
          <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto pb-2">
            {recentThreads.map((thread) => (
              <ThreadButton
                key={thread.id}
                thread={thread}
                active={active === 'chat' && activeThread === thread.id}
                onClick={() => {
                  onThreadSelect(thread.id)
                  onMobileOpenChange(false)
                }}
              />
            ))}
          </div>
        </div>

        {/* Bottom area: Pro plan, subtle Upgrade, Profile (click → Settings) */}
        <div className="border-t border-border/60 p-2">
          {/* Pro plan info — subtle, blends in */}
          <div className="px-2 py-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium text-foreground/80">Pro plan</span>
              <span className="text-muted-foreground">720 / 1,000</span>
            </div>
            <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-accent">
              <div
                className="h-full rounded-full bg-foreground/70"
                style={{ width: '72%' }}
              />
            </div>
            <div className="mt-1 text-[10px] text-muted-foreground">
              Image credits this month
            </div>
          </div>

          {/* Upgrade button — blends in by default, lightens on hover (like selected nav) */}
          <button
            onClick={() => onNavigate('settings')}
            className="mt-1 flex w-full items-center justify-between rounded-md px-2 py-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <span>Upgrade to Enterprise</span>
            <ArrowLeft className="h-3 w-3 rotate-180 opacity-0 transition-opacity group-hover:opacity-100" />
          </button>

          {/* Profile row — click → Settings */}
          <button
            onClick={() => {
              onNavigate('settings')
              onMobileOpenChange(false)
            }}
            className={cn(
              'mt-1 flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left transition-colors hover:bg-accent',
              active === 'settings' && 'bg-accent'
            )}
          >
            <div
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-semibold text-background"
              style={{ background: 'var(--foreground)' }}
            >
              PA
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[12px] font-medium text-foreground">
                Pulse Admin
              </div>
              <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <span>Pro plan</span>
                <span className="text-border">·</span>
                <span className="flex items-center gap-0.5">
                  <SettingsIcon className="h-2.5 w-2.5" />
                  Settings
                </span>
              </div>
            </div>
          </button>

          {/* Back to website — subtle */}
          <button
            onClick={onExit}
            className="mt-1 flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-[11px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <LogOut className="h-3 w-3" />
            Back to website
          </button>
        </div>
      </aside>
    </>
  )
}

function ThreadButton({
  thread,
  active,
  onClick,
}: {
  thread: ChatThread
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'group flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left transition-colors',
        active ? 'bg-accent' : 'hover:bg-accent/50'
      )}
    >
      <MessageSquare
        className={cn(
          'mt-0.5 h-3 w-3 shrink-0',
          active ? 'text-foreground' : 'text-muted-foreground/60'
        )}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-1.5">
          <span
            className={cn(
              'truncate text-[12px] font-medium',
              active ? 'text-foreground' : 'text-foreground/85'
            )}
          >
            {thread.title}
          </span>
          <span className="shrink-0 text-[9px] text-muted-foreground/70">
            {thread.timestamp}
          </span>
        </div>
        <p className="truncate text-[10px] text-muted-foreground/80">
          {thread.preview}
        </p>
      </div>
      {thread.unread && (
        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground" />
      )}
    </button>
  )
}

interface TopbarProps {
  title: string
  onOpenSidebar: () => void
  onExit: () => void
}

export function Topbar({ title, onOpenSidebar, onExit }: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border/60 bg-background/70 px-4 backdrop-blur-xl sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenSidebar}
          className="rounded-md p-1.5 text-muted-foreground hover:bg-accent lg:hidden"
          aria-label="Open sidebar"
        >
          <ChevronLeft className="h-5 w-5 rotate-180" />
        </button>
        <button
          onClick={onExit}
          className="hidden items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted-foreground hover:text-foreground lg:flex"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>
        <div className="hidden h-4 w-px bg-border lg:block" />
        <h1 className="text-sm font-semibold text-foreground sm:text-base">{title}</h1>
      </div>

      <div className="flex items-center gap-2">
        {/* Search */}
        <button className="hidden items-center gap-2 rounded-lg border border-border/60 bg-card/40 px-3 py-1.5 text-xs text-muted-foreground hover:bg-card md:flex">
          <Search className="h-3.5 w-3.5" />
          <span>Search…</span>
          <kbd className="ml-4 rounded border border-border bg-background/60 px-1.5 py-0.5 text-[10px] font-mono">
            ⌘K
          </kbd>
        </button>

        {/* Notifications */}
        <button
          className="relative rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-foreground"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-foreground" />
        </button>

        {/* Settings shortcut */}
        <button
          className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-foreground"
          aria-label="Settings"
        >
          <SettingsIcon className="h-4 w-4" />
        </button>

        {/* User avatar */}
        <div className="flex items-center gap-2 pl-1">
          <div
            className="grid h-8 w-8 place-items-center rounded-full text-xs font-semibold text-background"
            style={{ background: 'var(--foreground)' }}
          >
            PA
          </div>
          <div className="hidden text-left sm:block">
            <div className="text-xs font-semibold leading-tight">Pulse Admin</div>
            <div className="text-[10px] text-muted-foreground">Pro plan</div>
          </div>
        </div>
      </div>
    </header>
  )
}
