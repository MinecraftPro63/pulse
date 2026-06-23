'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Search, Plus, MoreVertical, Pin, Trash2, MessageSquare, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useToast } from '@/hooks/use-toast'

interface ChatListItem {
  id: string
  title: string
  model: string
  pinned: boolean
  updatedAt: string
  createdAt: string
  lastMessage: { content: string; role: string; createdAt: string } | null
}

interface ChatBrowseViewProps {
  onOpenChat: (chatId: string) => void
  onNewChat: () => void
  refreshKey: number
}

export function ChatBrowseView({ onOpenChat, onNewChat, refreshKey }: ChatBrowseViewProps) {
  const [chats, setChats] = React.useState<ChatListItem[]>([])
  const [loading, setLoading] = React.useState(true)
  const [query, setQuery] = React.useState('')
  const [filter, setFilter] = React.useState<'all' | 'pinned'>('all')
  const { toast } = useToast()

  const fetchChats = React.useCallback(async () => {
    try {
      const response = await fetch('/api/chats')
      if (!response.ok) return
      const data = await response.json()
      setChats(data.chats ?? [])
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    fetchChats()
  }, [fetchChats, refreshKey])

  const filtered = chats
    .filter((c) => (filter === 'pinned' ? c.pinned : true))
    .filter(
      (c) =>
        !query ||
        c.title.toLowerCase().includes(query.toLowerCase()) ||
        c.lastMessage?.content.toLowerCase().includes(query.toLowerCase())
    )

  const grouped = groupChatsByDate(filtered)

  const deleteChat = async (chatId: string, title: string) => {
    const response = await fetch(`/api/chats/${chatId}`, { method: 'DELETE' })
    if (response.ok) {
      setChats((prev) => prev.filter((c) => c.id !== chatId))
      toast({ title: 'Chat deleted', description: `"${title}" has been deleted.` })
    }
  }

  const togglePin = async (chatId: string, pinned: boolean) => {
    await fetch(`/api/chats/${chatId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pinned: !pinned }),
    })
    fetchChats()
  }

  return (
    <div className="mx-auto max-w-3xl p-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Chats</h1>
        <div className="flex items-center gap-2">
          {/* Filter dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-1.5 rounded-lg border border-border/60 bg-card/40 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-card">
                Filter: {filter === 'all' ? 'All' : 'Pinned'}
                <ChevronDown className="h-3 w-3" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              <DropdownMenuItem onClick={() => setFilter('all')}>
                All chats
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilter('pinned')}>
                Pinned only
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* New chat */}
          <button
            onClick={onNewChat}
            className="flex items-center gap-1.5 rounded-lg bg-foreground px-3 py-1.5 text-xs font-medium text-background transition-opacity hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            New chat
          </button>
        </div>
      </div>

      {/* Search bar */}
      <div className="mb-6 flex items-center gap-2 rounded-lg border border-border/60 bg-card/40 px-3 py-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search chats…"
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>

      {/* Chat list */}
      {loading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-lg border border-border/40 bg-card/40"
              style={{ animationDelay: `${i * 80}ms` }}
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/60 bg-card/20 py-16 text-center">
          <MessageSquare className="mb-3 h-8 w-8 text-muted-foreground/40" />
          <p className="text-sm font-medium text-foreground">
            {query ? 'No chats match your search' : 'No chats yet'}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {query ? 'Try a different query' : 'Click "New chat" to start your first conversation'}
          </p>
          {!query && (
            <button
              onClick={onNewChat}
              className="mt-4 flex items-center gap-1.5 rounded-lg bg-foreground px-4 py-2 text-xs font-medium text-background"
            >
              <Plus className="h-3.5 w-3.5" />
              New chat
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map((group) => (
            <div key={group.label}>
              <div className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                {group.label}
              </div>
              <div className="space-y-1">
                {group.chats.map((chat) => (
                  <motion.div
                    key={chat.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="group flex items-center gap-3 rounded-lg border border-border/40 bg-card/40 px-4 py-3 transition-colors hover:bg-card/80"
                  >
                    <button
                      onClick={() => onOpenChat(chat.id)}
                      className="flex flex-1 items-center gap-3 text-left"
                    >
                      <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent">
                        <MessageSquare className="h-3.5 w-3.5 text-foreground/70" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          {chat.pinned && <Pin className="h-3 w-3 text-muted-foreground" />}
                          <span className="truncate text-sm font-medium text-foreground">
                            {chat.title}
                          </span>
                        </div>
                        {chat.lastMessage && (
                          <p className="truncate text-xs text-muted-foreground">
                            {chat.lastMessage.content}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 text-[10px] text-muted-foreground/70">
                        {formatRelativeTime(chat.updatedAt)}
                      </span>
                    </button>

                    {/* More menu */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-muted-foreground opacity-0 transition-opacity hover:bg-accent hover:text-foreground group-hover:opacity-100"
                          aria-label="More options"
                        >
                          <MoreVertical className="h-3.5 w-3.5" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-36">
                        <DropdownMenuItem onClick={() => togglePin(chat.id, chat.pinned)}>
                          <Pin className="mr-2 h-3.5 w-3.5" />
                          {chat.pinned ? 'Unpin' : 'Pin'}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={() => deleteChat(chat.id, chat.title)}
                        >
                          <Trash2 className="mr-2 h-3.5 w-3.5" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

interface ChatGroup {
  label: string
  chats: ChatListItem[]
}

function groupChatsByDate(chats: ChatListItem[]): ChatGroup[] {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const yesterday = new Date(today.getTime() - 86400000)
  const sevenDaysAgo = new Date(today.getTime() - 7 * 86400000)
  const thirtyDaysAgo = new Date(today.getTime() - 30 * 86400000)

  const groups: Record<string, ChatListItem[]> = {
    Today: [],
    Yesterday: [],
    'Previous 7 days': [],
    'Previous 30 days': [],
    Older: [],
  }

  for (const chat of chats) {
    const d = new Date(chat.updatedAt)
    if (d >= today) groups.Today.push(chat)
    else if (d >= yesterday) groups.Yesterday.push(chat)
    else if (d >= sevenDaysAgo) groups['Previous 7 days'].push(chat)
    else if (d >= thirtyDaysAgo) groups['Previous 30 days'].push(chat)
    else groups.Older.push(chat)
  }

  return Object.entries(groups)
    .filter(([, c]) => c.length > 0)
    .map(([label, c]) => ({ label, chats: c }))
}

function formatRelativeTime(iso: string): string {
  const d = new Date(iso)
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffMin = Math.floor(diffMs / 60000)
  const diffHr = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHr / 24)

  if (diffMin < 1) return 'just now'
  if (diffMin < 60) return `${diffMin}m ago`
  if (diffHr < 24) return `${diffHr}h ago`
  if (diffDay === 1) return 'yesterday'
  if (diffDay < 7) return `${diffDay}d ago`
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}
