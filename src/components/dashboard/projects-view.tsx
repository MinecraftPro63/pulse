'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Plus, MoreVertical, Users, Calendar, Bot, KanbanSquare } from 'lucide-react'
import { PROJECTS, type Project } from '@/lib/constants'
import { cn } from '@/lib/utils'

const STATUS_STYLES: Record<Project['status'], { label: string; color: string; dot: string }> = {
  active: { label: 'Active', color: 'bg-pulse/15 text-pulse', dot: 'bg-pulse' },
  review: { label: 'In review', color: 'bg-amber-500/15 text-amber-300', dot: 'bg-amber-400' },
  shipped: { label: 'Shipped', color: 'bg-emerald-500/15 text-emerald-300', dot: 'bg-emerald-400' },
  planning: { label: 'Planning', color: 'bg-sky-500/15 text-sky-300', dot: 'bg-sky-400' },
}

export function ProjectsView() {
  const [view, setView] = React.useState<'grid' | 'board'>('grid')

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Projects</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Every chat, file and artifact rolls up into a project. Always in sync.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-border/60 bg-card/40 p-1">
            <button
              onClick={() => setView('grid')}
              className={cn(
                'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                view === 'grid' ? 'bg-accent text-foreground' : 'text-muted-foreground'
              )}
            >
              Grid
            </button>
            <button
              onClick={() => setView('board')}
              className={cn(
                'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                view === 'board' ? 'bg-accent text-foreground' : 'text-muted-foreground'
              )}
            >
              Board
            </button>
          </div>
          <button className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-pulse to-pulse-glow px-4 py-2 text-sm font-medium text-white shadow-lg">
            <Plus className="h-4 w-4" />
            New project
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total projects', value: PROJECTS.length, change: '+2 this month' },
          { label: 'Active now', value: PROJECTS.filter(p => p.status === 'active').length, change: '4 agents running' },
          { label: 'In review', value: PROJECTS.filter(p => p.status === 'review').length, change: '1 awaiting you' },
          { label: 'Shipped this Q', value: PROJECTS.filter(p => p.status === 'shipped').length, change: '+18% vs last Q' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.06 }}
            className="rounded-xl border border-border/60 bg-card/40 p-4"
          >
            <div className="text-xs text-muted-foreground">{stat.label}</div>
            <div className="mt-1 text-2xl font-semibold">{stat.value}</div>
            <div className="mt-1 text-[10px] text-emerald-400">{stat.change}</div>
          </motion.div>
        ))}
      </div>

      {/* Grid view */}
      {view === 'grid' && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((project, i) => (
            <ProjectCard key={project.id} project={project} delay={i * 0.06} />
          ))}
        </div>
      )}

      {/* Board view */}
      {view === 'board' && (
        <div className="grid gap-4 md:grid-cols-4">
          {(['planning', 'active', 'review', 'shipped'] as const).map((status) => {
            const items = PROJECTS.filter((p) => p.status === status)
            return (
              <div key={status} className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={cn('h-1.5 w-1.5 rounded-full', STATUS_STYLES[status].dot)} />
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {STATUS_STYLES[status].label}
                    </span>
                  </div>
                  <span className="text-[10px] text-muted-foreground">{items.length}</span>
                </div>
                <div className="space-y-2">
                  {items.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl border border-border/60 bg-card/40 p-3 transition-colors hover:bg-card/80"
                    >
                      <div className="text-xs font-semibold">{p.name}</div>
                      <div className="mt-0.5 text-[10px] text-muted-foreground line-clamp-2">
                        {p.description}
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex -space-x-1.5">
                          {Array.from({ length: p.members }).map((_, j) => (
                            <div
                              key={j}
                              className="h-5 w-5 rounded-full border-2 border-card bg-gradient-to-br from-pulse to-pulse-glow"
                            />
                          ))}
                        </div>
                        <span className="text-[10px] text-muted-foreground">{p.due}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function ProjectCard({ project, delay }: { project: Project; delay: number }) {
  const status = STATUS_STYLES[project.status]
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="group rounded-2xl border border-border/60 bg-card/40 p-5 transition-all hover:border-pulse/40 hover:bg-card/80 hover:shadow-[0_0_40px_-16px_color-mix(in_oklch,var(--pulse)_50%,transparent)]"
    >
      <div className="mb-3 flex items-start justify-between">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-pulse/20 to-pulse-glow/20 text-pulse">
          <KanbanSquare className="h-5 w-5" />
        </div>
        <button className="rounded-md p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-accent group-hover:opacity-100">
          <MoreVertical className="h-3.5 w-3.5" />
        </button>
      </div>

      <h3 className="text-base font-semibold">{project.name}</h3>
      <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{project.description}</p>

      <div className="mt-4 flex items-center gap-2">
        <span className={cn('flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-medium', status.color)}>
          <span className={cn('h-1.5 w-1.5 rounded-full', status.dot)} />
          {status.label}
        </span>
      </div>

      {/* Progress */}
      <div className="mt-4">
        <div className="mb-1 flex items-center justify-between text-[10px] text-muted-foreground">
          <span>Progress</span>
          <span>{project.progress}%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-accent">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-pulse to-pulse-glow"
            initial={{ width: 0 }}
            animate={{ width: `${project.progress}%` }}
            transition={{ duration: 0.8, delay: delay + 0.2 }}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 flex items-center justify-between border-t border-border/40 pt-3 text-[10px] text-muted-foreground">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Users className="h-3 w-3" />
            {project.members}
          </span>
          <span className="flex items-center gap-1">
            <Bot className="h-3 w-3" />
            {project.agents.length}
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {project.due}
          </span>
        </div>
        <div className="flex -space-x-1.5">
          {Array.from({ length: Math.min(project.members, 4) }).map((_, j) => (
            <div
              key={j}
              className="h-5 w-5 rounded-full border-2 border-card"
              style={{
                background: `linear-gradient(135deg, var(--pulse), var(--pulse-glow))`,
              }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  )
}
