'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Plus, Search, Bell, Settings, ChevronLeft, X, Sparkles } from 'lucide-react'
import { DASHBOARD_NAV } from '@/lib/constants'
import { Logo } from '@/components/shared/logo'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface SidebarProps {
  active: string
  onNavigate: (id: string) => void
  onExit: () => void
  mobileOpen: boolean
  onMobileOpenChange: (open: boolean) => void
}

export function Sidebar({
  active,
  onNavigate,
  onExit,
  mobileOpen,
  onMobileOpenChange,
}: SidebarProps) {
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
        {/* Header */}
        <div className="flex h-16 items-center justify-between border-b border-border/60 px-4">
          <Logo />
          <button
            onClick={() => onMobileOpenChange(false)}
            className="rounded-md p-1 text-muted-foreground hover:bg-accent lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* New chat CTA */}
        <div className="p-3">
          <button
            onClick={() => onNavigate('chat')}
            className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-lg bg-gradient-to-r from-pulse to-pulse-glow px-3 py-2 text-sm font-medium text-white shadow-lg shadow-pulse/20 transition-all hover:shadow-pulse/40"
          >
            <span className="relative z-10 flex items-center gap-2">
              <Plus className="h-4 w-4" />
              New chat
            </span>
            <span className="absolute inset-0 -translate-x-full bg-white/20 transition-transform duration-500 group-hover:translate-x-full" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3">
          <div className="px-2 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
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
                  'group relative flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-accent text-foreground'
                    : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="sidebar-active"
                    className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-gradient-to-b from-pulse to-pulse-glow"
                  />
                )}
                <item.icon
                  className={cn(
                    'h-4 w-4 shrink-0 transition-colors',
                    isActive ? 'text-pulse' : ''
                  )}
                />
                <span className="flex-1 text-left">{item.label}</span>
                {item.badge && (
                  <span className="rounded-full bg-pulse/20 px-1.5 py-0.5 text-[9px] font-semibold text-pulse">
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}

          {/* Recents */}
          <div className="px-2 py-2 pt-4 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
            Recent chats
          </div>
          {[
            'Q3 product launch',
            'Refactor auth middleware',
            'Marketing site copy v3',
            'Customer interviews',
            'Schema review',
          ].map((title, i) => (
            <button
              key={i}
              className="flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-left text-xs text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground"
            >
              <span className="h-1 w-1 rounded-full bg-muted-foreground/50" />
              <span className="truncate">{title}</span>
            </button>
          ))}
        </nav>

        {/* Bottom: upgrade + exit */}
        <div className="border-t border-border/60 p-3">
          <div className="relative overflow-hidden rounded-xl border border-pulse/30 bg-gradient-to-br from-pulse/10 to-transparent p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <Sparkles className="h-3.5 w-3.5 text-pulse" />
              Pro plan
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              720 / 1,000 image credits used this month.
            </p>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-accent">
              <div
                className="h-full rounded-full bg-gradient-to-r from-pulse to-pulse-glow"
                style={{ width: '72%' }}
              />
            </div>
            <button className="mt-3 w-full rounded-md bg-gradient-to-r from-pulse to-pulse-glow py-1.5 text-[11px] font-medium text-white">
              Upgrade to Enterprise
            </button>
          </div>

          <button
            onClick={onExit}
            className="mt-3 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to website
          </button>
        </div>
      </aside>
    </>
  )
}

interface TopbarProps {
  title: string
  onOpenSidebar: () => void
  onExit: () => void
}

export function Topbar({ title, onOpenSidebar, onExit }: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border/60 bg-background/70 px-4 backdrop-blur-xl sm:px-6">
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
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-pulse" />
        </button>

        {/* Settings */}
        <button
          className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-foreground"
          aria-label="Settings"
        >
          <Settings className="h-4 w-4" />
        </button>

        {/* User avatar */}
        <div className="flex items-center gap-2 pl-1">
          <div
            className="grid h-8 w-8 place-items-center rounded-full text-xs font-semibold text-white"
            style={{
              background:
                'linear-gradient(135deg, var(--pulse), var(--pulse-glow))',
            }}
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
