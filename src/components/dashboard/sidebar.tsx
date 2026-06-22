'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  Plus,
  Search,
  Bell,
  Settings as SettingsIcon,
  ChevronLeft,
  X,
  MessageSquare,
  Pin,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  Bot,
  ChevronDown,
  MoreVertical,
  Share,
  Trash2,
  Pin as PinIcon,
} from 'lucide-react'
import { DASHBOARD_NAV, CHAT_THREADS, type ChatThread } from '@/lib/constants'
import { Logo } from '@/components/shared/logo'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { useToast } from '@/hooks/use-toast'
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
  collapsed: boolean
  onCollapsedChange: (collapsed: boolean) => void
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
  collapsed,
  onCollapsedChange,
}: SidebarProps) {
  const pinnedThreads = CHAT_THREADS.filter((t) => t.pinned)
  const recentThreads = CHAT_THREADS.filter((t) => !t.pinned)
  const [logoHovered, setLogoHovered] = React.useState(false)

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
          'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border/60 bg-sidebar/60 backdrop-blur-xl transition-all duration-200 lg:static lg:translate-x-0',
          collapsed ? 'w-[56px]' : 'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Header — Logo (with hover-to-expand when collapsed) + collapse button */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-border/60 px-2">
          {/* Logo / expand button */}
          {collapsed ? (
            <button
              onClick={() => onCollapsedChange(false)}
              onMouseEnter={() => setLogoHovered(true)}
              onMouseLeave={() => setLogoHovered(false)}
              className="group grid h-9 w-9 place-items-center rounded-md transition-colors hover:bg-accent"
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <AnimatePresence mode="wait">
                {logoHovered ? (
                  <motion.span
                    key="expand"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.15 }}
                  >
                    <PanelLeftOpen className="h-4 w-4 text-foreground" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="logo"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.15 }}
                  >
                    <div
                      className="grid h-7 w-7 place-items-center rounded-lg"
                      style={{ background: 'var(--foreground)' }}
                    >
                      <svg
                        width={16}
                        height={16}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="var(--background)"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M2 12 L6 12 L8 4 L12 20 L14 12 L18 12 L20 8 L22 12" />
                      </svg>
                    </div>
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          ) : (
            <button
              onClick={() => onNavigate('chat')}
              className="flex items-center"
              aria-label="Go to chat"
            >
              <Logo size="sm" />
            </button>
          )}

          {/* Right side: collapse button (expanded) or nothing (collapsed) + mobile close */}
          <div className="flex items-center gap-0.5">
            {!collapsed && (
              <button
                onClick={() => onCollapsedChange(true)}
                className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )}
            <button
              onClick={() => onMobileOpenChange(false)}
              className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-accent lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* New chat box button with dropdown (Chat / Agent) */}
        <div className={cn('shrink-0 p-2', collapsed && 'px-1.5')}>
          {collapsed ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="grid h-9 w-9 place-items-center rounded-lg bg-foreground text-background transition-opacity hover:opacity-90"
                  aria-label="New chat"
                  title="New chat"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="right" align="start" className="w-48">
                <DropdownMenuItem onClick={onNewChat}>
                  <MessageSquare className="mr-2 h-4 w-4" />
                  New chat
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onNewChat}>
                  <Bot className="mr-2 h-4 w-4" />
                  New agent
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="group flex w-full items-center justify-between rounded-lg bg-foreground px-3 py-2 text-[13px] font-medium text-background transition-opacity hover:opacity-90">
                  <span className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    New chat
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuItem onClick={onNewChat}>
                  <MessageSquare className="mr-2 h-4 w-4" />
                  <div className="flex flex-col">
                    <span>New chat</span>
                    <span className="text-[10px] text-muted-foreground">
                      Single AI conversation
                    </span>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onNewChat}>
                  <Bot className="mr-2 h-4 w-4" />
                  <div className="flex flex-col">
                    <span>New agent</span>
                    <span className="text-[10px] text-muted-foreground">
                      Multi-agent workflow
                    </span>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Workspace nav */}
        <nav className={cn('space-y-0.5 px-2 py-1', collapsed && 'px-1.5')}>
          {!collapsed && (
            <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
              Workspace
            </div>
          )}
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
                  'group relative flex w-full items-center rounded-md font-medium transition-colors',
                  collapsed
                    ? 'justify-center px-0 py-2'
                    : 'gap-2.5 px-2 py-1.5 text-[13px]',
                  isActive
                    ? 'bg-accent text-foreground'
                    : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                )}
                title={collapsed ? item.label : undefined}
              >
                <item.icon className="h-3.5 w-3.5 shrink-0" />
                {!collapsed && <span className="flex-1 text-left">{item.label}</span>}
              </button>
            )
          })}
        </nav>

        {/* Pinned + Recent chats — hidden when collapsed */}
        {!collapsed && (
          <>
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
          </>
        )}

        {/* When collapsed, add a spacer to push bottom content down */}
        {collapsed && <div className="flex-1" />}

        {/* Bottom area: Pro plan, Upgrade, Profile, Back */}
        <div className={cn('border-t border-border/60 p-2', collapsed && 'px-1.5')}>
          {/* Pro plan info — only show when expanded */}
          {!collapsed && (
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
          )}

          {/* Upgrade button — blends in by default, lightens on hover */}
          {!collapsed ? (
            <button
              onClick={() => onNavigate('settings')}
              className="mt-1 flex w-full items-center justify-between rounded-md px-2 py-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <span>Upgrade to Enterprise</span>
              <ArrowLeft className="h-3 w-3 rotate-180 opacity-0 transition-opacity group-hover:opacity-100" />
            </button>
          ) : (
            <button
              onClick={() => onNavigate('settings')}
              className="grid h-8 w-full place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              title="Upgrade to Enterprise"
              aria-label="Upgrade"
            >
              <Sparkles className="h-3.5 w-3.5" />
            </button>
          )}

          {/* Profile row — click opens dropdown with Settings / Upgrade / Back to website */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className={cn(
                  'mt-1 flex w-full items-center rounded-md transition-colors hover:bg-accent',
                  collapsed ? 'justify-center px-0 py-2' : 'gap-2.5 px-2 py-2 text-left',
                  active === 'settings' && 'bg-accent'
                )}
                title={collapsed ? 'Account' : undefined}
              >
                <div
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-semibold text-background"
                  style={{ background: 'var(--foreground)' }}
                >
                  PA
                </div>
                {!collapsed && (
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12px] font-medium text-foreground">
                      Pulse Admin
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                      <span>Pro plan</span>
                      <span className="text-border">·</span>
                      <span>Account</span>
                    </div>
                  </div>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              side={collapsed ? 'right' : 'top'}
              align="start"
              className="w-52"
            >
              <div className="px-2 py-1.5">
                <div className="text-sm font-semibold">Pulse Admin</div>
                <div className="text-xs text-muted-foreground">admin@pulse.ai</div>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  onNavigate('settings')
                  onMobileOpenChange(false)
                }}
              >
                <SettingsIcon className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  onNavigate('settings')
                  onMobileOpenChange(false)
                }}
              >
                <Sparkles className="mr-2 h-4 w-4" />
                Upgrade to Enterprise
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onExit}>
                <LogOut className="mr-2 h-4 w-4" />
                Back to website
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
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
        'group flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors',
        active ? 'bg-accent' : 'hover:bg-accent/50'
      )}
    >
      <MessageSquare
        className={cn(
          'h-3 w-3 shrink-0',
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
      </div>
      {thread.unread && (
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-foreground" />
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
  const { toast } = useToast()

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border/60 bg-background/70 px-4 backdrop-blur-xl sm:px-6">
      {/* LEFT: Back + Title + Upgrade pill */}
      <div className="flex items-center gap-3 min-w-0">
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
        <h1 className="truncate text-sm font-semibold text-foreground sm:text-base">{title}</h1>

        {/* Upgrade pill — left side */}
        <button
          onClick={() => toast({ title: 'Upgrade', description: 'Redirecting to billing…' })}
          className="hidden items-center gap-1.5 rounded-full border border-border/60 bg-card/40 px-3 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground sm:flex"
        >
          <Sparkles className="h-3 w-3" />
          Upgrade
        </button>
      </div>

      {/* RIGHT: Search + Share + Three-dots (more) */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* Search */}
        <button className="hidden items-center gap-2 rounded-lg border border-border/60 bg-card/40 px-3 py-1.5 text-xs text-muted-foreground hover:bg-card md:flex">
          <Search className="h-3.5 w-3.5" />
          <span>Search…</span>
          <kbd className="ml-4 rounded border border-border bg-background/60 px-1.5 py-0.5 text-[10px] font-mono">
            ⌘K
          </kbd>
        </button>

        {/* Share */}
        <button
          onClick={() => toast({ title: 'Share chat', description: 'Share link copied to clipboard.' })}
          className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          aria-label="Share chat"
          title="Share chat"
        >
          <Share className="h-4 w-4" />
        </button>

        {/* Three-dots: Pin / Delete */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              aria-label="More options"
              title="More options"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem
              onClick={() => toast({ title: 'Chat pinned', description: `"${title}" pinned to the top.` })}
            >
              <PinIcon className="mr-2 h-4 w-4" />
              Pin chat
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => toast({ title: 'Chat deleted', description: `"${title}" has been deleted.` })}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete chat
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
