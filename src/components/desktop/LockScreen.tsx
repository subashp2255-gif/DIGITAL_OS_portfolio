import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Lock } from 'lucide-react'
import { PROFILE } from '../../data/profile'
import { WALLPAPERS } from '../../data/wallpapers'
import { useOSStore } from '../../store/useOSStore'
import { REDUCED_TRANSITION } from '../../utils/motionPresets'

export const LockScreen: React.FC = () => {
  const isLocked = useOSStore((s) => s.isLocked)
  const setLocked = useOSStore((s) => s.setLocked)
  const wallpaperId = useOSStore((s) => s.wallpaperId)
  const reducedMotion = useOSStore((s) => s.reducedMotion)

  const [now, setNow] = useState(() => new Date())
  const [passInput, setPassInput] = useState('')

  useEffect(() => {
    if (!isLocked) return
    const t = setInterval(() => setNow(new Date()), 10000)
    return () => clearInterval(t)
  }, [isLocked])

  const wallpaper = WALLPAPERS.find((w) => w.id === wallpaperId) ?? WALLPAPERS[0]
  const timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  const dateStr = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault()
    setPassInput('')
    setLocked(false)
  }

  return (
    <AnimatePresence>
      {isLocked && (
        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
          transition={reducedMotion ? REDUCED_TRANSITION : { duration: 0.28 }}
          style={{ background: wallpaper.background }}
          className="fixed inset-0 z-[9900] flex flex-col items-center justify-between py-16 px-6 text-white select-none"
          role="dialog"
          aria-modal="true"
          aria-label="SUBASH OS Lock Screen"
        >
          <div className="absolute inset-0 bg-black/25 backdrop-blur-md" aria-hidden="true" />

          {/* Top Date & Large Clock */}
          <div className="relative z-10 text-center mt-4">
            <div className="text-sm font-medium tracking-wide text-white/85">{dateStr}</div>
            <div className="mt-1 text-6xl sm:text-7xl font-semibold tracking-tight tabular-nums drop-shadow-lg">
              {timeStr}
            </div>
          </div>

          {/* Center Profile & Simulated Unlock */}
          <form
            onSubmit={handleUnlock}
            className="relative z-10 flex flex-col items-center gap-3.5"
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 via-indigo-600 to-violet-700 text-2xl font-bold shadow-2xl ring-2 ring-white/30">
              SP
            </div>
            <div className="text-center">
              <div className="text-base font-semibold">{PROFILE.name}</div>
              <div className="text-xs text-white/75">SUBASH OS · Guest Session</div>
            </div>

            <div className="mt-1 flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 backdrop-blur-xl">
              <Lock className="h-3.5 w-3.5 text-white/75" />
              <input
                type="password"
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                placeholder="Press Enter to Unlock"
                aria-label="Simulated Lock Screen Input"
                autoFocus
                className="w-40 bg-transparent text-xs text-white placeholder-white/70 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Unlock Desktop"
                className="flex h-6 w-6 items-center justify-center rounded-full bg-white/25 hover:bg-white/40 transition"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <span className="text-[11px] text-white/65">
              Simulated lock screen — no password required
            </span>
          </form>

          <div className="relative z-10 text-[11px] text-white/60">
            {PROFILE.education.institution}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
