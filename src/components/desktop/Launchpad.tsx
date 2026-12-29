import React, { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, X } from 'lucide-react'
import { APPS } from '../../data/apps'
import { useOSStore } from '../../store/useOSStore'
import { AppIcon } from '../icons/AppIcon'

export const Launchpad: React.FC = () => {
  const launchpadOpen = useOSStore((s) => s.launchpadOpen)
  const setLaunchpadOpen = useOSStore((s) => s.setLaunchpadOpen)
  const openApp = useOSStore((s) => s.openApp)
  const reducedMotion = useOSStore((s) => s.reducedMotion)

  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (launchpadOpen) {
      setTimeout(() => inputRef.current?.focus(), 30)
    }
  }, [launchpadOpen])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return APPS
    return APPS.filter(
      (app) =>
        app.name.toLowerCase().includes(q) ||
        app.subtitle.toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q),
    )
  }, [query])

  const handleClose = () => {
    setQuery('')
    setLaunchpadOpen(false)
  }

  return (
    <AnimatePresence>
      {launchpadOpen && (
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.2 }}
          onClick={handleClose}
          className="fixed inset-0 z-[9100] flex flex-col items-center bg-[#060916]/76 px-6 pt-16 pb-20 backdrop-blur-2xl"
          role="dialog"
          aria-label="Launchpad"
        >
          {/* Search Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="mb-12 flex w-full max-w-xs items-center gap-2 rounded-xl border border-white/18 bg-white/10 px-3.5 py-2 text-white shadow-xl"
          >
            <Search className="h-4 w-4 text-slate-300" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Launchpad"
              className="w-full bg-transparent text-sm text-white placeholder-slate-300/70 focus:outline-none"
              aria-label="Filter Launchpad applications"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-slate-300 hover:text-white"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* App Grid */}
          {filtered.length === 0 ? (
            <div className="mt-12 text-sm text-slate-300">No applications match “{query}”.</div>
          ) : (
            <div
              onClick={(e) => e.stopPropagation()}
              className="grid w-full max-w-4xl grid-cols-3 gap-x-8 gap-y-9 sm:grid-cols-4 md:grid-cols-6"
            >
              {filtered.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => {
                    setQuery('')
                    openApp(app.id)
                  }}
                  className="group flex flex-col items-center gap-2.5 rounded-2xl p-2 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  <div className="transition-transform duration-150 group-hover:scale-108 group-active:scale-95">
                    <AppIcon appId={app.id} size={66} />
                  </div>
                  <div className="text-center">
                    <div className="text-[12.5px] font-medium text-white drop-shadow">{app.name}</div>
                    <div className="hidden sm:block text-[10.5px] text-slate-300/80">{app.subtitle}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
