import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useOSStore } from '../../store/useOSStore'

export const BootScreen: React.FC = () => {
  const booted = useOSStore((s) => s.booted)
  const finishBoot = useOSStore((s) => s.finishBoot)
  const reducedMotion = useOSStore((s) => s.reducedMotion)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (booted) return
    if (reducedMotion) {
      setProgress(100)
      const t = setTimeout(finishBoot, 250)
      return () => clearTimeout(t)
    }

    const start = performance.now()
    const duration = 1850
    let rafId = 0

    const tick = (now: number) => {
      const elapsed = now - start
      const pct = Math.min(100, (elapsed / duration) * 100)
      setProgress(pct)
      if (pct < 100) {
        rafId = requestAnimationFrame(tick)
      } else {
        setTimeout(finishBoot, 180)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [booted, finishBoot, reducedMotion])

  return (
    <AnimatePresence>
      {!booted && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-[#060913] text-white select-none"
          role="dialog"
          aria-label="SUBASH OS Startup"
        >
          <div className="flex flex-col items-center gap-7">
            {/* Geometric OS emblem */}
            <div className="relative flex h-20 w-20 items-center justify-center rounded-[22px] bg-gradient-to-br from-blue-500 via-indigo-600 to-violet-800 shadow-[0_20px_50px_rgba(37,99,235,0.35)] ring-1 ring-white/20">
              <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" aria-hidden="true">
                <path
                  d="M41.5 22.5C41.5 18.9 37.5 16.5 32 16.5C26.5 16.5 22.5 19.1 22.5 23C22.5 27.1 26.7 28.8 32.5 30.2C38.4 31.6 42.5 33.4 42.5 38.5C42.5 43.3 37.9 46.5 31.8 46.5C25.5 46.5 21.5 43.4 21.5 39"
                  stroke="white"
                  strokeWidth="4.6"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <div className="text-center">
              <h1 className="text-lg font-semibold tracking-wide text-white/95">SUBASH OS</h1>
              <p className="mt-1 text-xs text-slate-400">Preparing your workspace...</p>
            </div>

            {/* Progress Bar */}
            <div className="h-1.5 w-52 overflow-hidden rounded-full bg-white/12">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-blue-500 transition-[width] duration-75"
                style={{ width: `${progress}%` }}
              />
            </div>

            <button
              type="button"
              onClick={finishBoot}
              className="mt-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/12 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              Skip Startup
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
