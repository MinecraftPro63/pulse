'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, FileText, Sparkles, ArrowRight, Filter } from 'lucide-react'

interface SearchResult {
  id: string
  title: string
  snippet: string
  source: string
  sourceType: 'notion' | 'drive' | 'github' | 'upload' | 'slack'
  relevance: number
}

const SAMPLE_RESULTS: SearchResult[] = [
  {
    id: '1',
    title: 'Q3 Product Positioning — Final',
    snippet: '...the agent SDK should lead with speed and trust. We are positioning Pulse as the fastest path from prompt to production, with multi-agent workflows as the differentiator...',
    source: 'notion://q3-positioning',
    sourceType: 'notion',
    relevance: 98,
  },
  {
    id: '2',
    title: 'Brand Voice Guide',
    snippet: '...use confident, future-facing language. Avoid hedging. Headlines should be short, declarative. Purple (#8B5CF6) is the primary brand color...',
    source: 'notion://brand-voice',
    sourceType: 'notion',
    relevance: 94,
  },
  {
    id: '3',
    title: 'Customer interview — Northwind',
    snippet: '...we tried six different AI tools and none of them could cite our own docs. Pulse was the first one that actually grounded its answers in our knowledge base...',
    source: 'gdocs://northwind-interview',
    sourceType: 'drive',
    relevance: 87,
  },
  {
    id: '4',
    title: 'agent-sdk-spec.md',
    snippet: '...the SDK exposes a single `pulse.chat()` method that routes to the optimal model. Multi-agent workflows are spawned via `pulse.workflow()` with a directed acyclic graph of agents...',
    source: 'github://pulse/agent-sdk-spec.md',
    sourceType: 'github',
    relevance: 82,
  },
  {
    id: '5',
    title: '#product-launches channel',
    snippet: '...@sara shipped the v1 site today. Conversion is up 18% on the new hero. Let\'s A/B test the headline variations next week...',
    source: 'slack://product-launches',
    sourceType: 'slack',
    relevance: 71,
  },
]

const SOURCE_COLORS: Record<SearchResult['sourceType'], string> = {
  notion: 'bg-slate-500/15 text-slate-300',
  drive: 'bg-emerald-500/15 text-emerald-300',
  github: 'bg-purple-500/15 text-purple-300',
  upload: 'bg-pulse/15 text-pulse',
  slack: 'bg-amber-500/15 text-amber-300',
}

export function SearchView() {
  const [query, setQuery] = React.useState('agent SDK positioning')
  const [results, setResults] = React.useState<SearchResult[]>(SAMPLE_RESULTS)
  const [searching, setSearching] = React.useState(false)

  const search = (q?: string) => {
    const term = q ?? query
    if (!term.trim()) return
    setQuery(term)
    setSearching(true)
    setTimeout(() => {
      setResults(SAMPLE_RESULTS)
      setSearching(false)
    }, 700)
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <h2 className="text-xl font-semibold">Knowledge Search</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Search across all your connected sources with cited, relevance-ranked results.
        </p>
      </div>

      {/* Search bar */}
      <div className="relative">
        <div className="flex items-center gap-2 rounded-2xl border border-border/60 bg-card/60 p-2 backdrop-blur-sm">
          <div className="flex flex-1 items-center gap-2 px-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && search()}
              placeholder="Ask anything across your knowledge base…"
              className="flex-1 bg-transparent py-1.5 text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
          <button className="flex items-center gap-1 rounded-lg border border-border/60 bg-background/60 px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-accent">
            <Filter className="h-3 w-3" />
            All sources
          </button>
          <button
            onClick={() => search()}
            className="rounded-lg bg-gradient-to-r from-pulse to-pulse-glow px-4 py-1.5 text-xs font-medium text-white shadow-lg"
          >
            Search
          </button>
        </div>
      </div>

      {/* AI summary */}
      <AnimatePresence>
        {!searching && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="relative overflow-hidden rounded-2xl border border-pulse/30 bg-gradient-to-br from-pulse/10 to-transparent p-5"
          >
            <div className="mb-2 flex items-center gap-2">
              <div className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-pulse to-pulse-glow">
                <Sparkles className="h-3.5 w-3.5 text-white" />
              </div>
              <span className="text-sm font-semibold">AI summary</span>
              <span className="rounded-full bg-pulse/15 px-2 py-0.5 text-[10px] font-medium text-pulse">
                5 sources
              </span>
            </div>
            <p className="text-sm leading-relaxed text-foreground/90">
              Based on the Q3 positioning doc, brand voice guide, and Northwind customer
              interview, your agent SDK should lead with{' '}
              <span className="font-semibold text-pulse">speed and trust</span>, with
              multi-agent workflows as the key differentiator. Headlines should be short
              and declarative. Cited grounding is the #1 reason customers cite for
              choosing Pulse.
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {['notion://q3-positioning', 'notion://brand-voice', 'gdocs://northwind-interview'].map((c) => (
                <span
                  key={c}
                  className="rounded-full bg-pulse/15 px-2 py-0.5 text-[10px] font-medium text-pulse"
                >
                  {c}
                </span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {searching ? 'Searching…' : `${results.length} results`}
          </span>
        </div>

        {searching ? (
          <div className="space-y-2">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-xl border border-border/40 bg-card/40"
                style={{ animationDelay: `${i * 100}ms` }}
              />
            ))}
          </div>
        ) : (
          results.map((result, i) => (
            <motion.div
              key={result.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="group rounded-xl border border-border/60 bg-card/40 p-4 transition-all hover:border-pulse/40 hover:bg-card"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-accent">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground group-hover:text-pulse">
                      {result.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground line-clamp-2">
                      {result.snippet}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${SOURCE_COLORS[result.sourceType]}`}>
                        {result.sourceType}
                      </span>
                      <span className="text-[10px] text-muted-foreground">{result.source}</span>
                      <span className="text-border">·</span>
                      <span className="text-[10px] text-muted-foreground">
                        {result.relevance}% match
                      </span>
                    </div>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground/40 transition-all group-hover:translate-x-1 group-hover:text-pulse" />
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  )
}
