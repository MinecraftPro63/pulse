'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FileUp, Search, Plus, MoreVertical, FileText, FileSpreadsheet, FileCode, FileImage, FileAudio, Folder, Upload, Filter } from 'lucide-react'
import { FILE_ITEMS, type FileItem } from '@/lib/constants'
import { cn } from '@/lib/utils'

const FILE_ICONS: Record<FileItem['type'], typeof FileText> = {
  pdf: FileText,
  doc: FileText,
  sheet: FileSpreadsheet,
  code: FileCode,
  image: FileImage,
  audio: FileAudio,
}

const FILE_COLORS: Record<FileItem['type'], string> = {
  pdf: 'text-red-400 bg-red-500/10',
  doc: 'text-sky-400 bg-sky-500/10',
  sheet: 'text-emerald-400 bg-emerald-500/10',
  code: 'text-purple-400 bg-purple-500/10',
  image: 'text-pink-400 bg-pink-500/10',
  audio: 'text-amber-400 bg-amber-500/10',
}

export function FilesView() {
  const [dragOver, setDragOver] = React.useState(false)
  const [files, setFiles] = React.useState(FILE_ITEMS)
  const [filter, setFilter] = React.useState<'all' | FileItem['source']>('all')
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return
    const newFiles: FileItem[] = Array.from(fileList).map((f, i) => ({
      id: `up-${Date.now()}-${i}`,
      name: f.name,
      type: 'doc' as const,
      size: `${(f.size / 1024).toFixed(1)} KB`,
      modified: 'Just now',
      source: 'upload' as const,
    }))
    setFiles((prev) => [...newFiles, ...prev])
  }

  const filtered = filter === 'all' ? files : files.filter((f) => f.source === filter)

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Files & Knowledge</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Upload, connect and search across all your team&apos;s content.
          </p>
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-pulse to-pulse-glow px-4 py-2 text-sm font-medium text-white shadow-lg"
        >
          <Upload className="h-4 w-4" />
          Upload files
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragOver(false)
          handleFiles(e.dataTransfer.files)
        }}
        className={cn(
          'relative grid place-items-center rounded-2xl border-2 border-dashed p-8 text-center transition-all',
          dragOver ? 'border-pulse bg-pulse/5' : 'border-border/60 bg-card/40'
        )}
      >
        <motion.div
          animate={dragOver ? { scale: 1.05 } : { scale: 1 }}
          className="flex flex-col items-center gap-3"
        >
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-pulse to-pulse-glow shadow-lg">
            <FileUp className="h-6 w-6 text-white" />
          </div>
          <div>
            <p className="text-base font-semibold">Drop files here</p>
            <p className="mt-1 text-xs text-muted-foreground">
              PDFs, docs, sheets, code, audio, video — up to 200 MB each
            </p>
          </div>
        </motion.div>
      </div>

      {/* Connected sources */}
      <div>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Connected sources
        </h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { name: 'Notion', count: '327 pages', color: 'bg-slate-500/15 text-slate-300' },
            { name: 'Google Drive', count: '1.2k files', color: 'bg-emerald-500/15 text-emerald-300' },
            { name: 'GitHub', count: '4 repos', color: 'bg-purple-500/15 text-purple-300' },
            { name: 'Slack', count: '12 channels', color: 'bg-amber-500/15 text-amber-300' },
          ].map((source) => (
            <div
              key={source.name}
              className="flex items-center gap-3 rounded-xl border border-border/60 bg-card/40 p-3"
            >
              <div className={cn('grid h-9 w-9 place-items-center rounded-lg text-xs font-bold', source.color)}>
                {source.name.charAt(0)}
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium">{source.name}</div>
                <div className="text-[10px] text-muted-foreground">{source.count}</div>
              </div>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </div>
          ))}
        </div>
      </div>

      {/* Files table */}
      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            All files ({filtered.length})
          </h3>
          <div className="flex items-center gap-1">
            {(['all', 'upload', 'notion', 'drive', 'github'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  'rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition-colors',
                  filter === f
                    ? 'bg-pulse/15 text-pulse'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border/60 bg-card/40">
          <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 border-b border-border/60 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70 md:grid">
            <span>Name</span>
            <span>Source</span>
            <span>Size</span>
            <span>Modified</span>
            <span></span>
          </div>
          {filtered.map((file, i) => {
            const Icon = FILE_ICONS[file.type]
            return (
              <motion.div
                key={file.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.04 }}
                className="grid grid-cols-[1fr_auto] items-center gap-4 border-b border-border/40 px-4 py-3 transition-colors last:border-0 hover:bg-accent/30 md:grid-cols-[2fr_1fr_1fr_1fr_auto]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-lg', FILE_COLORS[file.type])}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{file.name}</div>
                    <div className="text-[10px] text-muted-foreground md:hidden">
                      {file.size} · {file.modified}
                    </div>
                  </div>
                </div>
                <span className="hidden text-xs text-muted-foreground md:block">
                  <span className="capitalize">{file.source}</span>
                </span>
                <span className="hidden text-xs text-muted-foreground md:block">{file.size}</span>
                <span className="hidden text-xs text-muted-foreground md:block">{file.modified}</span>
                <button className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground">
                  <MoreVertical className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
