import React, { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Layers,
  Maximize,
  RotateCcw,
  Search,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { PROJECTS } from '../data/projects'
import { SKILL_CATEGORIES, SKILLS } from '../data/skills'
import { useOSStore } from '../store/useOSStore'
import type { SkillCategory } from '../types/os'
import { cn } from '../utils/cn'

type TreeViewMode = 'tree' | 'constellation' | 'radial'

const SkillsApp: React.FC<{ payload?: Record<string, unknown> }> = ({ payload }) => {
  const [viewMode, setViewMode] = useState<TreeViewMode>('tree')
  const [activeCategory, setActiveCategory] = useState<SkillCategory | 'All'>(
    (payload?.category as SkillCategory) || 'All',
  )
  const [selectedSkillId, setSelectedSkillId] = useState<string>(
    (payload?.skillId as string) || 'python',
  )
  const [search, setSearch] = useState('')
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>(() =>
    SKILL_CATEGORIES.reduce<Record<string, boolean>>((acc, c) => {
      acc[c] = true
      return acc
    }, {}),
  )
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })

  const openApp = useOSStore((s) => s.openApp)
  const reducedMotion = useOSStore((s) => s.reducedMotion)

  useEffect(() => {
    if (payload?.category) setActiveCategory(payload.category as SkillCategory)
    if (payload?.skillId) setSelectedSkillId(payload.skillId as string)
  }, [payload?.category, payload?.skillId])

  const visibleCategories = useMemo(
    () => (activeCategory === 'All' ? SKILL_CATEGORIES : [activeCategory]),
    [activeCategory],
  )

  const filteredSkills = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return SKILLS
    return SKILLS.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q),
    )
  }, [search])

  const selectedSkill = SKILLS.find((s) => s.id === selectedSkillId) ?? SKILLS[0]
  const connectedProjects = PROJECTS.filter((p) =>
    selectedSkill.projectIds.includes(p.id),
  )

  const toggleCategory = (cat: string) => {
    setExpandedCats((prev) => ({ ...prev, [cat]: !prev[cat] }))
  }

  const expandAll = () => {
    setExpandedCats(
      SKILL_CATEGORIES.reduce<Record<string, boolean>>((acc, c) => {
        acc[c] = true
        return acc
      }, {}),
    )
  }

  const collapseAll = () => {
    setExpandedCats(
      SKILL_CATEGORIES.reduce<Record<string, boolean>>((acc, c) => {
        acc[c] = false
        return acc
      }, {}),
    )
  }

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button, input')) return
    const startX = e.clientX
    const startY = e.clientY
    const orig = { ...pan }
    const onMove = (ev: MouseEvent) => {
      setPan({ x: orig.x + (ev.clientX - startX), y: orig.y + (ev.clientY - startY) })
    }
    const onUp = () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  // Compute node positions for Constellation & Radial views
  const graphLayout = useMemo(() => {
    const cx = 370
    const cy = 225
    const catCount = visibleCategories.length

    const catPositions: Record<string, { x: number; y: number }> = {}
    const skillPositions: Record<string, { x: number; y: number }> = {}

    visibleCategories.forEach((cat, cIdx) => {
      const catSkills = filteredSkills.filter((s) => s.category === cat)
      if (viewMode === 'radial') {
        const angle = (cIdx / Math.max(1, catCount)) * Math.PI * 2 - Math.PI / 2
        const catX = cx + Math.cos(angle) * 115
        const catY = cy + Math.sin(angle) * 105
        catPositions[cat] = { x: catX, y: catY }

        catSkills.forEach((sk, sIdx) => {
          const spread = 0.42
          const offset =
            catSkills.length > 1
              ? (sIdx / (catSkills.length - 1) - 0.5) * spread
              : 0
          const sAngle = angle + offset
          const r = 200 + (sIdx % 2) * 32
          skillPositions[sk.id] = {
            x: cx + Math.cos(sAngle) * r,
            y: cy + Math.sin(sAngle) * (r * 0.85),
          }
        })
      } else {
        // Constellation View
        const colX = 110 + (cIdx % 3) * 250
        const rowY = cIdx < 3 ? 115 : 315
        catPositions[cat] = { x: colX, y: rowY }
        catSkills.forEach((sk, sIdx) => {
          const angle = (sIdx / Math.max(1, catSkills.length)) * Math.PI * 1.4 - 0.4
          skillPositions[sk.id] = {
            x: colX + Math.cos(angle) * 90,
            y: rowY + 42 + Math.sin(angle) * 44,
          }
        })
      }
    })

    return { cx, cy, catPositions, skillPositions }
  }, [visibleCategories, filteredSkills, viewMode])

  return (
    <div className="flex h-full flex-col text-slate-100">
      {/* Top Controls Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-white/[0.03] px-3.5 py-2">
        {/* Segmented View Mode Control */}
        <div className="flex items-center rounded-lg border border-white/10 bg-white/5 p-0.5 text-[11px]">
          {(
            [
              { id: 'tree', label: 'Tree' },
              { id: 'constellation', label: 'Constellation' },
              { id: 'radial', label: 'Radial' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setViewMode(m.id)
                setZoom(m.id === 'tree' ? 1 : 0.92)
                setPan({ x: 0, y: 0 })
              }}
              className={cn(
                'rounded-md px-2.5 py-1 font-medium transition',
                viewMode === m.id ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white',
              )}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Search & Branch / Zoom Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2 py-1">
            <Search className="h-3 w-3 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search skills…"
              aria-label="Search skills"
              className="w-24 bg-transparent text-[11px] text-white placeholder-slate-400 focus:outline-none"
            />
          </div>

          {viewMode === 'tree' && (
            <>
              <button
                type="button"
                onClick={expandAll}
                title="Expand all branches"
                aria-label="Expand all branches"
                className="rounded-lg bg-white/8 p-1.5 text-slate-300 hover:bg-white/15"
              >
                <ChevronsUpDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={collapseAll}
                title="Collapse all branches"
                aria-label="Collapse all branches"
                className="rounded-lg bg-white/8 p-1.5 text-slate-300 hover:bg-white/15"
              >
                <ChevronsDownUp className="h-3.5 w-3.5" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.1).toFixed(2))))}
            className="rounded-lg bg-white/8 p-1.5 text-slate-300 hover:bg-white/15"
            aria-label="Zoom Out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(0.82)
              setPan({ x: 0, y: 0 })
            }}
            className="rounded-lg bg-white/8 p-1.5 text-slate-300 hover:bg-white/15"
            title="Fit to screen"
            aria-label="Fit tree to screen"
          >
            <Maximize className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1)
              setPan({ x: 0, y: 0 })
            }}
            className="rounded-lg bg-white/8 p-1.5 text-slate-300 hover:bg-white/15"
            title="Reset Camera"
            aria-label="Reset Camera"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.35, Number((z + 0.1).toFixed(2))))}
            className="rounded-lg bg-white/8 p-1.5 text-slate-300 hover:bg-white/15"
            aria-label="Zoom In"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-white/8 bg-white/[0.02] px-3.5 py-1.5">
        <button
          type="button"
          onClick={() => setActiveCategory('All')}
          className={cn(
            'rounded-md px-2 py-0.5 text-[11px] font-medium transition',
            activeCategory === 'All'
              ? 'bg-blue-600 text-white'
              : 'bg-white/5 text-slate-300 hover:bg-white/10',
          )}
        >
          All Categories
        </button>
        {SKILL_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={cn(
              'rounded-md px-2 py-0.5 text-[11px] font-medium whitespace-nowrap transition',
              activeCategory === cat
                ? 'bg-blue-600 text-white'
                : 'bg-white/5 text-slate-300 hover:bg-white/10',
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Main Split: Interactive Knowledge Graph + Animated Inspector */}
      <div className="flex flex-1 overflow-hidden">
        <div
          onMouseDown={handleCanvasMouseDown}
          className="mac-scroll relative flex-1 overflow-auto p-5 cursor-grab active:cursor-grabbing"
        >
          <div
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
              transformOrigin: 'top left',
            }}
            className="transition-transform duration-100"
          >
            {viewMode === 'tree' ? (
              <div className="space-y-4">
                {/* Animated Root Activation Node */}
                <motion.div
                  initial={reducedMotion ? false : { opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.35 }}
                  className="relative inline-flex items-center gap-2 rounded-xl border border-blue-400/50 bg-blue-600/20 px-4 py-2 text-xs font-semibold tracking-wide text-white shadow-[0_0_24px_rgba(59,130,246,0.22)]"
                >
                  {!reducedMotion && (
                    <span className="h-2 w-2 rounded-full bg-sky-400 animate-ping" aria-hidden="true" />
                  )}
                  <Layers className="h-4 w-4 text-sky-300" />
                  SUBASH P — DEVELOPER JOURNEY
                </motion.div>

                {/* Hierarchical Animated Branches */}
                <div className="relative space-y-4 border-l-2 border-sky-400/30 pl-6">
                  {visibleCategories.map((cat, cIdx) => {
                    const catSkills = filteredSkills.filter((s) => s.category === cat)
                    if (catSkills.length === 0) return null
                    const isCatActive = selectedSkill.category === cat
                    const isExpanded = expandedCats[cat] ?? true

                    return (
                      <div key={cat} className="relative space-y-2">
                        <div className="flex items-center gap-2">
                          <svg width="26" height="14" className="-ml-6 shrink-0" aria-hidden="true">
                            <motion.path
                              d="M0 7 C13 7, 13 7, 26 7"
                              stroke={isCatActive ? '#38bdf8' : 'rgba(148,163,184,0.35)'}
                              strokeWidth={isCatActive ? 2.2 : 1.6}
                              fill="none"
                              initial={reducedMotion ? false : { pathLength: 0 }}
                              animate={{ pathLength: 1 }}
                              transition={{ duration: 0.35, delay: cIdx * 0.05 }}
                            />
                            {isCatActive && !reducedMotion && (
                              <circle r="2.5" fill="#7dd3fc">
                                <animateMotion dur="1.6s" repeatCount="indefinite" path="M0 7 C13 7, 13 7, 26 7" />
                              </circle>
                            )}
                          </svg>

                          <button
                            type="button"
                            onClick={() => toggleCategory(cat)}
                            className={cn(
                              'inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-[11px] font-semibold transition',
                              isCatActive
                                ? 'bg-blue-600/30 text-white ring-1 ring-blue-400/45'
                                : 'bg-white/10 text-slate-200 hover:bg-white/15',
                            )}
                          >
                            {isExpanded ? (
                              <ChevronDown className="h-3 w-3" />
                            ) : (
                              <ChevronRight className="h-3 w-3" />
                            )}
                            {cat}
                          </button>
                        </div>

                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                              className="ml-6 flex flex-wrap gap-2 overflow-hidden py-0.5"
                            >
                              {catSkills.map((sk, sIdx) => {
                                const active = selectedSkill.id === sk.id
                                const sameBranch = selectedSkill.category === cat
                                return (
                                  <motion.button
                                    key={sk.id}
                                    type="button"
                                    initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: sIdx * 0.03, duration: 0.2 }}
                                    whileHover={reducedMotion ? undefined : { scale: 1.05 }}
                                    whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                                    onClick={() => setSelectedSkillId(sk.id)}
                                    className={cn(
                                      'rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors',
                                      active
                                        ? 'border-blue-400 bg-blue-600 text-white shadow-[0_0_18px_rgba(59,130,246,0.45)]'
                                        : sameBranch
                                          ? 'border-white/15 bg-white/[0.06] text-slate-100 hover:border-sky-400/50 hover:bg-white/12'
                                          : 'border-white/10 bg-white/[0.03] text-slate-300 opacity-75 hover:opacity-100',
                                    )}
                                  >
                                    {sk.name}
                                  </motion.button>
                                )
                              })}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )
                  })}
                </div>
              </div>
            ) : (
              /* Constellation & Radial SVG Knowledge Graph */
              <div className="relative h-[470px] w-[760px]">
                <svg viewBox="0 0 760 470" className="pointer-events-none absolute inset-0 h-full w-full">
                  {visibleCategories.map((cat) => {
                    const catPos = graphLayout.catPositions[cat]
                    if (!catPos) return null
                    const isCatActive = selectedSkill.category === cat
                    const rootPath = `M ${graphLayout.cx} ${graphLayout.cy} Q ${(graphLayout.cx + catPos.x) / 2} ${graphLayout.cy} ${catPos.x} ${catPos.y}`
                    const catSkills = filteredSkills.filter((s) => s.category === cat)

                    return (
                      <g key={cat}>
                        <motion.path
                          d={rootPath}
                          stroke={isCatActive ? '#38bdf8' : 'rgba(148,163,184,0.28)'}
                          strokeWidth={isCatActive ? 2.2 : 1.2}
                          fill="none"
                          initial={reducedMotion ? false : { pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.45 }}
                        />
                        {isCatActive && !reducedMotion && (
                          <circle r="3" fill="#7dd3fc">
                            <animateMotion dur="2s" repeatCount="indefinite" path={rootPath} />
                          </circle>
                        )}

                        {catSkills.map((sk) => {
                          const skPos = graphLayout.skillPositions[sk.id]
                          if (!skPos) return null
                          const isSkillActive = selectedSkill.id === sk.id
                          const skPath = `M ${catPos.x} ${catPos.y} L ${skPos.x} ${skPos.y}`
                          return (
                            <g key={sk.id}>
                              <motion.path
                                d={skPath}
                                stroke={
                                  isSkillActive
                                    ? '#60a5fa'
                                    : isCatActive
                                      ? 'rgba(56,189,248,0.45)'
                                      : 'rgba(148,163,184,0.2)'
                                }
                                strokeWidth={isSkillActive ? 2.2 : 1.1}
                                fill="none"
                                initial={reducedMotion ? false : { pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 0.35 }}
                              />
                              {isSkillActive && !reducedMotion && (
                                <circle r="2.8" fill="#bae6fd">
                                  <animateMotion dur="1.5s" repeatCount="indefinite" path={skPath} />
                                </circle>
                              )}
                            </g>
                          )
                        })}
                      </g>
                    )
                  })}
                </svg>

                {/* Central Hub Node */}
                <div
                  style={{ left: graphLayout.cx - 88, top: graphLayout.cy - 18 }}
                  className="absolute z-10 flex w-[176px] items-center justify-center gap-1.5 rounded-xl border border-blue-400/50 bg-blue-600/25 px-3 py-2 text-[10.5px] font-bold text-white backdrop-blur-md shadow-[0_0_24px_rgba(59,130,246,0.3)]"
                >
                  <Layers className="h-3.5 w-3.5 text-sky-300 shrink-0" />
                  <span className="truncate">SUBASH P · JOURNEY</span>
                </div>

                {/* Category Nodes */}
                {visibleCategories.map((cat) => {
                  const pos = graphLayout.catPositions[cat]
                  if (!pos) return null
                  const active = selectedSkill.category === cat
                  return (
                    <div
                      key={cat}
                      style={{ left: pos.x - 42, top: pos.y - 12 }}
                      className={cn(
                        'absolute z-10 rounded-lg border px-2.5 py-0.5 text-[10.5px] font-semibold backdrop-blur-md transition',
                        active
                          ? 'border-sky-400/60 bg-sky-500/25 text-white'
                          : 'border-white/15 bg-slate-900/50 text-slate-300',
                      )}
                    >
                      {cat}
                    </div>
                  )
                })}

                {/* Skill Nodes */}
                {filteredSkills
                  .filter((s) => visibleCategories.includes(s.category))
                  .map((sk) => {
                    const pos = graphLayout.skillPositions[sk.id]
                    if (!pos) return null
                    const active = selectedSkill.id === sk.id
                    return (
                      <motion.button
                        key={sk.id}
                        type="button"
                        whileHover={reducedMotion ? undefined : { scale: 1.08 }}
                        whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                        onClick={() => setSelectedSkillId(sk.id)}
                        style={{ left: pos.x - 36, top: pos.y - 14 }}
                        className={cn(
                          'absolute z-20 rounded-xl border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md transition-colors',
                          active
                            ? 'border-blue-400 bg-blue-600 text-white shadow-[0_0_16px_rgba(59,130,246,0.5)]'
                            : 'border-white/15 bg-slate-900/65 text-slate-200 hover:border-sky-400/60',
                        )}
                      >
                        {sk.name}
                      </motion.button>
                    )
                  })}
              </div>
            )}
          </div>
        </div>

        {/* Animated Right-Side Skill Inspector */}
        <aside className="mac-scroll w-72 shrink-0 overflow-y-auto border-l border-white/10 bg-white/[0.02] p-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedSkill.id}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
            >
              <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/20 px-2.5 py-0.5 text-[10.5px] font-medium text-teal-200">
                <Layers className="h-3 w-3" />
                {selectedSkill.category}
              </div>
              <h2 className="mt-2.5 text-lg font-bold text-white">{selectedSkill.name}</h2>
              <div className="mt-0.5 text-[10.5px] text-slate-400">
                Source: {selectedSkill.verifiedSource}
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                {selectedSkill.description}
              </p>

              <div className="mt-5">
                <h3 className="text-[10.5px] font-semibold tracking-wider text-slate-400 uppercase">
                  Related Projects ({connectedProjects.length})
                </h3>
                {connectedProjects.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">
                    Foundational skill applied across coursework and development workflows.
                  </p>
                ) : (
                  <div className="mt-2 space-y-2">
                    {connectedProjects.map((proj, idx) => (
                      <motion.button
                        key={proj.id}
                        type="button"
                        initial={reducedMotion ? false : { opacity: 0, x: 8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.04, duration: 0.18 }}
                        onClick={() => openApp('projects', { projectId: proj.id })}
                        className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-left transition hover:bg-white/12"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-white">{proj.name}</div>
                          <div className="truncate text-[10.5px] text-slate-400">{proj.tagline}</div>
                        </div>
                        <ArrowUpRight className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                      </motion.button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </aside>
      </div>
    </div>
  )
}

export default SkillsApp
