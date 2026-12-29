import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  GitBranch,
  Layers,
  Maximize2,
  Minimize2,
  X,
} from 'lucide-react'
import { PROJECTS } from '../../data/projects'
import { useOSStore } from '../../store/useOSStore'
import { cn } from '../../utils/cn'
import { DIALOG_SPRING, REDUCED_TRANSITION } from '../../utils/motionPresets'

export const QuickLook: React.FC = () => {
  const item = useOSStore((s) => s.quickLookItem)
  const setQuickLookItem = useOSStore((s) => s.setQuickLookItem)
  const openApp = useOSStore((s) => s.openApp)
  const reducedMotion = useOSStore((s) => s.reducedMotion)
  const [expanded, setExpanded] = useState(false)

  const navList = item?.navList
  const currentIdx = navList && item ? navList.findIndex((n) => n.id === item.id) : -1

  const goPrev = () => {
    if (!navList || navList.length < 2 || currentIdx < 0) return
    const prev = navList[(currentIdx - 1 + navList.length) % navList.length]
    setQuickLookItem({ ...prev, navList })
  }

  const goNext = () => {
    if (!navList || navList.length < 2 || currentIdx < 0) return
    const next = navList[(currentIdx + 1) % navList.length]
    setQuickLookItem({ ...next, navList })
  }

  useEffect(() => {
    if (!item) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.code === 'Space') {
        e.preventDefault()
        e.stopPropagation()
        setQuickLookItem(null)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        goPrev()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        goNext()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  })

  const project = item?.projectId ? PROJECTS.find((p) => p.id === item.projectId) : null

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.1 : 0.16 }}
          onMouseDown={() => setQuickLookItem(null)}
          className="fixed inset-0 z-[9400] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[3px]"
          role="dialog"
          aria-modal="true"
          aria-label={`Quick Look: ${item.title}`}
        >
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 10 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 6 }}
            transition={reducedMotion ? REDUCED_TRANSITION : DIALOG_SPRING}
            onMouseDown={(e) => e.stopPropagation()}
            className={cn(
              'mac-dialog w-full overflow-hidden border border-white/18 text-slate-100 transition-[max-width]',
              expanded ? 'max-w-[780px]' : 'max-w-[560px]',
            )}
          >
            {/* Quick Look Title Bar */}
            <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.05] px-4 py-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Eye className="h-4 w-4 text-sky-400 shrink-0" />
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-white">{item.title}</div>
                  <div className="truncate text-[10.5px] text-slate-400">
                    Quick Look · {item.kind} · {item.subtitle}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {navList && navList.length > 1 && (
                  <div className="flex items-center gap-0.5 rounded-lg bg-white/8 p-0.5">
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous item"
                      className="rounded p-1 text-slate-300 hover:bg-white/15 hover:text-white"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next item"
                      className="rounded p-1 text-slate-300 hover:bg-white/15 hover:text-white"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setExpanded((e) => !e)}
                  aria-label={expanded ? 'Restore size' : 'Expand preview'}
                  className="rounded-lg bg-white/8 p-1.5 text-slate-300 hover:bg-white/15 hover:text-white"
                >
                  {expanded ? (
                    <Minimize2 className="h-3.5 w-3.5" />
                  ) : (
                    <Maximize2 className="h-3.5 w-3.5" />
                  )}
                </button>

                {(item.appId || project) && (
                  <button
                    type="button"
                    onClick={() => {
                      const targetApp = item.appId ?? 'projects'
                      const payload = project ? { projectId: project.id } : undefined
                      setQuickLookItem(null)
                      openApp(targetApp, payload)
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-blue-500"
                  >
                    Open <ExternalLink className="h-3 w-3" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setQuickLookItem(null)}
                  aria-label="Close Quick Look"
                  className="rounded-full bg-white/10 p-1 text-slate-300 hover:bg-white/20 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Preview Content */}
            <div className="mac-scroll max-h-[65vh] overflow-y-auto p-5 text-xs space-y-4">
              {project ? (
                <>
                  <p className="leading-relaxed text-slate-200">{project.summary}</p>
                  {project.features.length > 0 && (
                    <div>
                      <div className="mb-1.5 text-[10.5px] font-semibold tracking-wider text-slate-400 uppercase">
                        Verified Capabilities
                      </div>
                      <ul className="space-y-1 text-slate-300">
                        {project.features.map((f) => (
                          <li key={f} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-sky-400 shrink-0" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {project.techStack.length > 0 && (
                    <div>
                      <div className="mb-1.5 flex items-center gap-1 text-[10.5px] font-semibold tracking-wider text-slate-400 uppercase">
                        <Layers className="h-3 w-3" /> Stack
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {project.techStack.map((t) => (
                          <span
                            key={t}
                            className="rounded-md border border-white/10 bg-white/8 px-2 py-0.5 text-[11px] text-white"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setQuickLookItem(null)
                        openApp('architecture', { projectId: project.id })
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/8 px-3 py-1.5 text-[11px] font-medium text-sky-300 hover:bg-white/15"
                    >
                      <GitBranch className="h-3.5 w-3.5" /> Inspect Architecture
                    </button>
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <p className="leading-relaxed text-slate-200">
                    {item.description ?? item.subtitle}
                  </p>
                  {item.techStack && item.techStack.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {item.techStack.map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-white/10 bg-white/8 px-2 py-0.5 text-[11px]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
