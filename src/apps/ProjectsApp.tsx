import React, { useEffect, useState } from 'react'
import {
  AlertTriangle,
  Bot,
  ExternalLink,
  FolderKanban,
  GitBranch,
  Globe,
  Layers,
} from 'lucide-react'
import { GitHubIcon } from '../components/icons/BrandIcons'
import { PROJECTS } from '../data/projects'
import { useOSStore } from '../store/useOSStore'
import type { ProjectItem } from '../types/os'
import { cn } from '../utils/cn'

const CATEGORIES = [
  'All',
  'AI & Agents',
  'Full-Stack Web',
  'Civic Tech',
  'Healthcare Prototype',
] as const

const ProjectsApp: React.FC<{ payload?: Record<string, unknown> }> = ({ payload }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [selectedId, setSelectedId] = useState<string>(
    (payload?.projectId as string) || PROJECTS[0].id,
  )
  const openApp = useOSStore((s) => s.openApp)

  useEffect(() => {
    if (payload?.projectId && typeof payload.projectId === 'string') {
      setSelectedId(payload.projectId)
      setSelectedCategory('All')
    }
  }, [payload?.projectId])

  const filtered =
    selectedCategory === 'All'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === selectedCategory)

  const selected: ProjectItem =
    PROJECTS.find((p) => p.id === selectedId) ?? filtered[0] ?? PROJECTS[0]

  return (
    <div className="flex h-full text-slate-100">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 border-r border-white/10 bg-white/[0.03] flex flex-col">
        <div className="border-b border-white/10 p-3">
          <div className="mb-2 text-[10.5px] font-semibold tracking-wider text-slate-400 uppercase">
            Categories
          </div>
          <div className="flex flex-wrap gap-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  'rounded-md px-2 py-1 text-[11px] transition',
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white font-medium'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10',
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mac-scroll flex-1 space-y-1 overflow-y-auto p-2">
          {filtered.map((proj) => {
            const active = selected.id === proj.id
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => setSelectedId(proj.id)}
                className={cn(
                  'flex w-full flex-col rounded-xl px-3 py-2 text-left transition',
                  active
                    ? 'bg-blue-600/85 text-white shadow'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-semibold">{proj.name}</span>
                  {proj.isPrototype && (
                    <span className="rounded bg-amber-500/25 px-1.5 py-0.5 text-[9px] font-medium text-amber-200">
                      Prototype
                    </span>
                  )}
                </div>
                <span
                  className={cn(
                    'mt-0.5 truncate text-[11px]',
                    active ? 'text-blue-100' : 'text-slate-400',
                  )}
                >
                  {proj.tagline}
                </span>
              </button>
            )
          })}
        </div>
      </aside>

      {/* Project Detail Pane */}
      <div className="mac-scroll flex-1 overflow-y-auto p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-sky-300">
              <FolderKanban className="h-3 w-3" />
              {selected.category}
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">
              {selected.name}
            </h1>
            <p className="mt-1 text-sm text-slate-300">{selected.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openApp('architecture', { projectId: selected.id })}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-500"
            >
              <GitBranch className="h-3.5 w-3.5" />
              Architecture Lab
            </button>
            {selected.id === 'jarvis' && (
              <button
                type="button"
                onClick={() => openApp('jarvis')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-violet-500"
              >
                <Bot className="h-3.5 w-3.5" />
                Launch JARVIS App
              </button>
            )}
            {selected.githubUrl && (
              <a
                href={selected.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                GitHub
                <ExternalLink className="h-3 w-3 opacity-70" />
              </a>
            )}
            {selected.demoUrl && (
              <button
                type="button"
                onClick={() => openApp('safari', { url: selected.demoUrl })}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-500"
              >
                <Globe className="h-3.5 w-3.5" />
                Open in Safari
              </button>
            )}
          </div>
        </div>

        {/* Prototype Warning if applicable */}
        {selected.isPrototype && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <div>
              <div className="font-semibold">Prototype / Demo Notice</div>
              <p className="mt-0.5 text-amber-100/90">{selected.statusNote}</p>
            </div>
          </div>
        )}

        {/* Overview */}
        <div className="mt-5 space-y-5">
          <section>
            <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Overview
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">{selected.summary}</p>
          </section>

          {/* Features */}
          <section>
            <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Verified Capabilities
            </h2>
            <ul className="mt-2 space-y-1.5">
              {selected.features.map((feat) => (
                <li
                  key={feat}
                  className="flex items-start gap-2 text-xs leading-relaxed text-slate-200"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-sky-400 shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Architecture */}
          {selected.architecture && (
            <section className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Architecture
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                {selected.architecture}
              </p>
            </section>
          )}

          {/* Tech Stack */}
          <section>
            <h2 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-400 uppercase">
              <Layers className="h-3.5 w-3.5" />
              Verified Technology Stack
            </h2>
            {selected.techStack.length > 0 ? (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {selected.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-white/15 bg-white/8 px-3 py-1 text-xs font-medium text-white"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-400">
                {selected.statusNote ?? 'Tech stack details will be added once published.'}
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

export default ProjectsApp
