'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Copy, Check, RefreshCw, Maximize2, Minimize2, FileCode, Eye } from 'lucide-react'
import type { ActivityFile } from '@/lib/constants'
import { cn } from '@/lib/utils'

interface CodePreviewPanelProps {
  file: ActivityFile | null
  onClose: () => void
}

export function CodePreviewPanel({ file, onClose }: CodePreviewPanelProps) {
  const [view, setView] = React.useState<'code' | 'preview'>('code')
  const [fullscreen, setFullscreen] = React.useState(false)
  const [copied, setCopied] = React.useState(false)
  const [refreshKey, setRefreshKey] = React.useState(0)

  // Reset to code view when file changes
  React.useEffect(() => {
    setView('code')
  }, [file?.name])

  const copy = () => {
    if (!file?.code) return
    navigator.clipboard?.writeText(file.code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const refresh = () => setRefreshKey((k) => k + 1)

  return (
    <AnimatePresence>
      {file && (
        <>
          {/* Backdrop (only in fullscreen) */}
          {fullscreen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setFullscreen(false)}
              className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm"
            />
          )}

          <motion.div
            initial={{ x: '100%', opacity: 0.5 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0.5 }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
            className={cn(
              'flex flex-col border-l border-border/60 bg-card/95 backdrop-blur-xl',
              fullscreen
                ? 'fixed inset-4 z-50 rounded-xl'
                : 'absolute inset-y-0 right-0 w-full md:w-[560px] lg:w-[640px]'
            )}
          >
            {/* Header — file name + actions */}
            <div className="flex h-11 shrink-0 items-center justify-between border-b border-border/60 px-3">
              {/* Left: file name + language */}
              <div className="flex min-w-0 items-center gap-2">
                <FileCode className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span className="truncate text-xs font-medium text-foreground">
                  {file.name}
                </span>
                {file.language && (
                  <>
                    <span className="text-border">·</span>
                    <span className="shrink-0 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                      {file.language}
                    </span>
                  </>
                )}
              </div>

              {/* Right: action buttons */}
              <div className="flex shrink-0 items-center gap-0.5">
                {/* Copy */}
                <button
                  onClick={copy}
                  className="flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  title="Copy code"
                  aria-label="Copy code"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-foreground" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>

                {/* Refresh */}
                <button
                  onClick={refresh}
                  className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  title="Refresh"
                  aria-label="Refresh"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>

                {/* Fullscreen toggle */}
                <button
                  onClick={() => setFullscreen(!fullscreen)}
                  className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  title={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                  aria-label="Toggle fullscreen"
                >
                  {fullscreen ? (
                    <Minimize2 className="h-3.5 w-3.5" />
                  ) : (
                    <Maximize2 className="h-3.5 w-3.5" />
                  )}
                </button>

                {/* Close */}
                <button
                  onClick={onClose}
                  className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  title="Close"
                  aria-label="Close panel"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Code/Preview toggle tabs */}
            <div className="flex shrink-0 items-center gap-1 border-b border-border/60 px-3 py-1.5">
              <button
                onClick={() => setView('code')}
                className={cn(
                  'flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors',
                  view === 'code'
                    ? 'bg-accent text-foreground'
                    : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                )}
              >
                <FileCode className="h-3 w-3" />
                Code
              </button>
              {file.preview && (
                <button
                  onClick={() => setView('preview')}
                  className={cn(
                    'flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors',
                    view === 'preview'
                      ? 'bg-accent text-foreground'
                      : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                  )}
                >
                  <Eye className="h-3 w-3" />
                  Preview
                </button>
              )}
            </div>

            {/* Content area */}
            <div className="min-h-0 flex-1 overflow-hidden">
              <AnimatePresence mode="wait">
                {view === 'code' ? (
                  <motion.div
                    key={`code-${refreshKey}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="h-full overflow-auto bg-[#0d0d12] font-mono text-[12px] leading-relaxed"
                  >
                    {file.code ? (
                      <StreamingCode code={file.code} language={file.language ?? 'tsx'} refreshKey={refreshKey} />
                    ) : (
                      <div className="grid h-full place-items-center text-xs text-muted-foreground">
                        No code content
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key={`preview-${refreshKey}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="h-full bg-white"
                  >
                    {file.preview ? (
                      <iframe
                        srcDoc={file.preview}
                        title="Preview"
                        className="h-full w-full border-0"
                        sandbox="allow-scripts"
                        style={{ colorScheme: 'light' }}
                      />
                    ) : (
                      <div className="grid h-full place-items-center text-xs text-muted-foreground">
                        No preview available
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

/** Streams code character-by-character to simulate the AI writing it live */
function StreamingCode({
  code,
  language,
  refreshKey,
}: {
  code: string
  language: string
  refreshKey: number
}) {
  const [displayedLength, setDisplayedLength] = React.useState(0)
  const [done, setDone] = React.useState(false)

  React.useEffect(() => {
    setDisplayedLength(0)
    setDone(false)
    const total = code.length
    // Stream at ~8 chars per tick, 30ms interval → ~266 chars/sec (fewer re-renders)
    const charsPerTick = 8
    const interval = setInterval(() => {
      setDisplayedLength((prev) => {
        const next = prev + charsPerTick
        if (next >= total) {
          clearInterval(interval)
          setDone(true)
          return total
        }
        return next
      })
    }, 30)
    return () => clearInterval(interval)
  }, [refreshKey])

  const visibleCode = code.slice(0, displayedLength)
  const visibleLines = visibleCode.split('\n')
  // If we're mid-stream and the last line isn't complete, don't show a trailing newline
  const totalLines = code.split('\n').length
  const currentLineCount = visibleLines.length

  return (
    <div className="flex">
      {/* Line numbers — show all line numbers but only highlight up to current */}
      <div className="select-none border-r border-border/40 px-3 py-4 text-right text-muted-foreground/40">
        {Array.from({ length: totalLines }).map((_, i) => (
          <div
            key={i}
            className={cn(
              'leading-relaxed',
              i < currentLineCount ? 'text-muted-foreground/40' : 'text-muted-foreground/15'
            )}
          >
            {i + 1}
          </div>
        ))}
      </div>
      {/* Streaming code content */}
      <pre className="flex-1 overflow-x-auto px-4 py-4">
        <code>
          {visibleLines.map((line, i) => (
            <div key={i} className="leading-relaxed">
              {highlightLine(line, language)}
              {/* Blinking cursor on the last line while streaming */}
              {!done && i === currentLineCount - 1 && (
                <span className="ml-0.5 inline-block h-3 w-1.5 animate-pulse bg-foreground/80 align-middle" />
              )}
            </div>
          ))}
        </code>
      </pre>
    </div>
  )
}

function CodeWithLineNumbers({ code, language }: { code: string; language: string }) {
  const lines = code.split('\n')
  return (
    <div className="flex">
      {/* Line numbers */}
      <div className="select-none border-r border-border/40 px-3 py-4 text-right text-muted-foreground/40">
        {lines.map((_, i) => (
          <div key={i} className="leading-relaxed">
            {i + 1}
          </div>
        ))}
      </div>
      {/* Code content with simple syntax highlighting */}
      <pre className="flex-1 overflow-x-auto px-4 py-4">
        <code>
          {lines.map((line, i) => (
            <div key={i} className="leading-relaxed">
              {highlightLine(line, language)}
            </div>
          ))}
        </code>
      </pre>
    </div>
  )
}

/** Very lightweight syntax highlighter — colors keywords, strings, comments, JSX tags */
function highlightLine(line: string, language: string): React.ReactNode {
  // Tokenize: comments, strings, keywords, JSX tags, numbers
  const parts: React.ReactNode[] = []
  let i = 0
  let key = 0

  // Comment check (// or #)
  const commentMatch = line.match(/^(\s*)(\/\/.*|#.*)$/)
  if (commentMatch) {
    return (
      <>
        {commentMatch[1]}
        <span className="text-muted-foreground/50 italic">{commentMatch[2]}</span>
      </>
    )
  }

  // Tokenize the rest
  const tokenRegex = /(`[^`]*`|'[^']*'|"[^"]*"|\b(?:import|export|from|const|let|var|function|return|if|else|for|while|class|extends|new|async|await|default|interface|type|enum|public|private|static|void|null|undefined|true|false|this|super|try|catch|throw)\b|<\/?[A-Z][a-zA-Z0-9]*|\b\d+\b)/g
  let lastIndex = 0
  let match

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index))
    }
    const token = match[0]
    if (token.startsWith('`') || token.startsWith("'") || token.startsWith('"')) {
      parts.push(
        <span key={key++} className="text-amber-300">
          {token}
        </span>
      )
    } else if (token.startsWith('</') || token.startsWith('<')) {
      parts.push(
        <span key={key++} className="text-sky-300">
          {token}
        </span>
      )
    } else if (/^\d+$/.test(token)) {
      parts.push(
        <span key={key++} className="text-pink-300">
          {token}
        </span>
      )
    } else {
      parts.push(
        <span key={key++} className="text-purple-300">
          {token}
        </span>
      )
    }
    lastIndex = match.index + token.length
  }
  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex))
  }
  return parts.length > 0 ? parts : '\u00A0'
}
