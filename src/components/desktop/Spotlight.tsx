import React, { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, BookOpen, Clock, FolderKanban, GitBranch, GraduationCap, Layers, Lock, Mail, Search, Sparkles } from 'lucide-react'
import { APPS } from '../../data/apps'
import { ARCHITECTURES } from '../../data/architectures'
import { PROFILE } from '../../data/profile'
import { PROJECTS } from '../../data/projects'
import { SKILLS } from '../../data/skills'
import { useOSStore } from '../../store/useOSStore'
import type { AppId } from '../../types/os'
import { cn } from '../../utils/cn'
import { AppIcon } from '../icons/AppIcon'

interface SearchResult {
  id: string
  title: string
  subtitle: string
  kind: 'App' | 'Project' | 'Skill' | 'Architecture' | 'Journal' | 'Profile' | 'Action'
  appId?: AppId
  action: () => void
}

export const Spotlight: React.FC = () => {
  const spotlightOpen = useOSStore((s) => s.spotlightOpen)
  const setSpotlightOpen = useOSStore((s) => s.setSpotlightOpen)
  const openApp = useOSStore((s) => s.openApp)
  const setSimpleView = useOSStore((s) => s.setSimpleView)
  const setLocked = useOSStore((s) => s.setLocked)
  const recentSearches = useOSStore((s) => s.recentSearches)
  const addRecentSearch = useOSStore((s) => s.addRecentSearch)
  const journalNotes = useOSStore((s) => s.journalNotes)
  const reducedMotion = useOSStore((s) => s.reducedMotion)

  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (spotlightOpen) {
      setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [spotlightOpen])

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase()

    const appResults: SearchResult[] = APPS.map((app) => ({
      id: `app-${app.id}`,
      title: app.name,
      subtitle: app.subtitle,
      kind: 'App',
      appId: app.id,
      action: () => {
        addRecentSearch(app.name)
        openApp(app.id)
      },
    }))

    const projectResults: SearchResult[] = PROJECTS.map((p) => ({
      id: `proj-${p.id}`,
      title: p.name,
      subtitle: p.tagline,
      kind: 'Project',
      action: () => {
        addRecentSearch(p.name)
        openApp('projects', { projectId: p.id })
      },
    }))

    const skillResults: SearchResult[] = SKILLS.map((s) => ({
      id: `skill-${s.id}`,
      title: s.name,
      subtitle: `${s.category} · ${s.verifiedSource}`,
      kind: 'Skill',
      action: () => {
        addRecentSearch(s.name)
        openApp('skills', { category: s.category, skillId: s.id })
      },
    }))

    const archResults: SearchResult[] = ARCHITECTURES.map((a) => ({
      id: `arch-${a.projectId}`,
      title: `${a.projectName} Architecture`,
      subtitle: `${a.verifiedDetailLevel} · Architecture Lab`,
      kind: 'Architecture',
      action: () => {
        addRecentSearch(a.projectName)
        openApp('architecture', { projectId: a.projectId })
      },
    }))

    const noteResults: SearchResult[] = journalNotes.map((n) => ({
      id: `note-${n.id}`,
      title: n.title,
      subtitle: `${n.category} · Developer Journal`,
      kind: 'Journal',
      action: () => {
        addRecentSearch(n.title)
        openApp('notes', { noteId: n.id })
      },
    }))

    const profileResults: SearchResult[] = [
      {
        id: 'prof-edu',
        title: PROFILE.education.degree,
        subtitle: `${PROFILE.education.institution} · Expected ${PROFILE.education.expectedGraduation} · CGPA ${PROFILE.education.cgpa}`,
        kind: 'Profile',
        action: () => openApp('about'),
      },
      {
        id: 'prof-contact',
        title: `Contact ${PROFILE.name}`,
        subtitle: `GitHub: ${PROFILE.links.github}`,
        kind: 'Profile',
        action: () => openApp('mail'),
      },
    ]

    const quickActions: SearchResult[] = [
      {
        id: 'act-simple-view',
        title: 'Switch to Simple View',
        subtitle: 'Conventional recruiter-friendly portfolio layout',
        kind: 'Action',
        action: () => {
          setSpotlightOpen(false)
          setSimpleView(true)
        },
      },
      {
        id: 'act-lock',
        title: 'Lock Screen',
        subtitle: 'Lock SUBASH OS desktop session',
        kind: 'Action',
        action: () => {
          setSpotlightOpen(false)
          setLocked(true)
        },
      },
    ]

    const all = [
      ...appResults,
      ...projectResults,
      ...skillResults,
      ...archResults,
      ...noteResults,
      ...profileResults,
      ...quickActions,
    ]
    if (!q) return all.slice(0, 8)

    return all
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.kind.toLowerCase().includes(q),
      )
      .slice(0, 10)
  }, [query, openApp, setSimpleView, setSpotlightOpen, addRecentSearch, journalNotes])

  const handleClose = () => {
    setQuery('')
    setSelectedIndex(0)
    setSpotlightOpen(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((i) => (results.length ? (i + 1) % results.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((i) => (results.length ? (i - 1 + results.length) % results.length : 0))
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault()
      results[selectedIndex].action()
      setQuery('')
    } else if (e.key === 'Escape') {
      e.preventDefault()
      handleClose()
    }
  }

  return (
    <AnimatePresence>
      {spotlightOpen && (
        <motion.div
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[9200] flex items-start justify-center bg-black/40 pt-[14vh] backdrop-blur-[3px]"
          onMouseDown={handleClose}
          role="dialog"
          aria-label="Spotlight Search"
        >
          <motion.div
            initial={reducedMotion ? false : { scale: 0.96, y: -10, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={reducedMotion ? undefined : { scale: 0.96, y: -8, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onMouseDown={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
            className="mac-glass mx-4 w-full max-w-[620px] overflow-hidden rounded-2xl border border-white/22 shadow-[0_32px_90px_rgba(0,0,0,0.7)]"
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <Search className="h-5 w-5 shrink-0 text-sky-300" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setSelectedIndex(0)
                }}
                placeholder="Spotlight Search — apps, projects, skills, actions…"
                className="w-full bg-transparent text-[15px] text-white placeholder-slate-400 focus:outline-none"
                aria-label="Spotlight Search Input"
              />
              <kbd className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-slate-300">
                ESC
              </kbd>
            </div>

            {/* Recent Searches Chips */}
            {!query && recentSearches.length > 0 && (
              <div className="flex items-center gap-1.5 border-b border-white/8 bg-white/[0.02] px-4 py-2 text-[11px]">
                <Clock className="h-3 w-3 text-slate-400" />
                <span className="text-slate-400">Recent:</span>
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setQuery(term)
                      setSelectedIndex(0)
                    }}
                    className="rounded-md bg-white/8 px-2 py-0.5 text-slate-200 transition hover:bg-white/18"
                  >
                    {term}
                  </button>
                ))}
              </div>
            )}

            {/* Results */}
            <div className="mac-scroll max-h-[360px] overflow-y-auto p-2">
              {results.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-400">
                  No matching apps, projects, or skills for “{query}”.
                </div>
              ) : (
                results.map((item, idx) => {
                  const active = idx === selectedIndex
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => {
                        item.action()
                        setQuery('')
                      }}
                      className={cn(
                        'flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition',
                        active ? 'bg-blue-600 text-white' : 'text-slate-200 hover:bg-white/8',
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {item.appId ? (
                          <AppIcon appId={item.appId} size={30} />
                        ) : item.kind === 'Project' ? (
                          <div className="flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-indigo-500/30 text-indigo-200">
                            <FolderKanban className="h-4 w-4" />
                          </div>
                        ) : item.kind === 'Skill' ? (
                          <div className="flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-teal-500/30 text-teal-200">
                            <Layers className="h-4 w-4" />
                          </div>
                        ) : item.kind === 'Architecture' ? (
                          <div className="flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-cyan-500/30 text-cyan-200">
                            <GitBranch className="h-4 w-4" />
                          </div>
                        ) : item.kind === 'Journal' ? (
                          <div className="flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-amber-500/30 text-amber-200">
                            <BookOpen className="h-4 w-4" />
                          </div>
                        ) : item.kind === 'Profile' ? (
                          <div className="flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-blue-500/30 text-blue-200">
                            {item.id === 'prof-edu' ? (
                              <GraduationCap className="h-4 w-4" />
                            ) : (
                              <Mail className="h-4 w-4" />
                            )}
                          </div>
                        ) : item.id === 'act-lock' ? (
                          <div className="flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-slate-500/30 text-slate-200">
                            <Lock className="h-4 w-4" />
                          </div>
                        ) : (
                          <div className="flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-sky-500/30 text-sky-200">
                            <Sparkles className="h-4 w-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="truncate text-[13.5px] font-medium">{item.title}</div>
                          <div
                            className={cn(
                              'truncate text-[11.5px]',
                              active ? 'text-blue-100' : 'text-slate-400',
                            )}
                          >
                            {item.subtitle}
                          </div>
                        </div>
                      </div>
                      <div className="ml-3 flex shrink-0 items-center gap-2">
                        <span
                          className={cn(
                            'rounded px-1.5 py-0.5 text-[10px] font-medium',
                            active ? 'bg-white/20 text-white' : 'bg-white/8 text-slate-400',
                          )}
                        >
                          {item.kind}
                        </span>
                        {active && <ArrowRight className="h-3.5 w-3.5" />}
                      </div>
                    </button>
                  )
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
