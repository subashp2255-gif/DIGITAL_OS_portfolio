import React, { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FileText, FolderKanban, StickyNote } from 'lucide-react'
import { APPS } from '../../data/apps'
import { WALLPAPERS } from '../../data/wallpapers'
import { useOSStore } from '../../store/useOSStore'
import { cn } from '../../utils/cn'
import { AppIcon, LaunchpadIcon } from '../icons/AppIcon'

type BootStage = 'init' | 'entrance' | 'assembly' | 'magnify' | 'reveal'

const AMBIENT_PARTICLES = [
  { left: '14%', top: '22%', size: 6, delay: 0 },
  { left: '82%', top: '18%', size: 5, delay: 0.2 },
  { left: '26%', top: '62%', size: 4, delay: 0.35 },
  { left: '74%', top: '56%', size: 6, delay: 0.15 },
  { left: '48%', top: '28%', size: 4, delay: 0.25 },
  { left: '60%', top: '70%', size: 5, delay: 0.4 },
]

export const BootScreen: React.FC = () => {
  const booted = useOSStore((s) => s.booted)
  const finishBoot = useOSStore((s) => s.finishBoot)
  const wallpaperId = useOSStore((s) => s.wallpaperId)
  const dockSize = useOSStore((s) => s.dockSize)
  const reducedMotion = useOSStore((s) => s.reducedMotion)

  const [stage, setStage] = useState<BootStage>('init')
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  )

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (booted) return
    const prefersReduced =
      reducedMotion ||
      (typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)

    if (prefersReduced) {
      const t = setTimeout(finishBoot, 250)
      return () => clearTimeout(t)
    }

    const timers: ReturnType<typeof setTimeout>[] = [
      setTimeout(() => setStage('entrance'), 500),
      setTimeout(() => setStage('assembly'), 1500),
      setTimeout(() => setStage('magnify'), 2200),
      setTimeout(() => setStage('reveal'), 2700),
      setTimeout(() => finishBoot(), 3200),
    ]

    return () => timers.forEach(clearTimeout)
  }, [booted, finishBoot, reducedMotion])

  const wallpaper = WALLPAPERS.find((w) => w.id === wallpaperId) ?? WALLPAPERS[0]

  // Exact Dock icon sequence matching Dock.tsx (or MobileDesktop.tsx on mobile)
  const dockSequence = useMemo(() => {
    if (isMobile) {
      return (['finder', 'projects', 'jarvis', 'resume'] as const).map((id) => ({
        key: id,
        render: () => <AppIcon appId={id} size={46} />,
      }))
    }

    const mainApps = APPS.filter((a) => a.pinnedInDock && a.category !== 'System')
    const systemApps = APPS.filter((a) => a.pinnedInDock && a.category === 'System')

    return [
      {
        key: 'launchpad',
        render: () => <LaunchpadIcon size={dockSize} />,
      },
      ...mainApps.map((app) => ({
        key: app.id,
        render: () => <AppIcon appId={app.id} size={dockSize} />,
      })),
      {
        key: 'stack-projects',
        render: () => (
          <div
            style={{ width: dockSize, height: dockSize, borderRadius: Math.round(dockSize * 0.225) }}
            className="flex items-center justify-center bg-gradient-to-br from-blue-400 to-indigo-600 text-white shadow-md ring-1 ring-white/25"
          >
            <FolderKanban className="h-5 w-5" />
          </div>
        ),
      },
      {
        key: 'stack-documents',
        render: () => (
          <div
            style={{ width: dockSize, height: dockSize, borderRadius: Math.round(dockSize * 0.225) }}
            className="flex items-center justify-center bg-gradient-to-br from-rose-400 to-red-600 text-white shadow-md ring-1 ring-white/25"
          >
            <FileText className="h-5 w-5" />
          </div>
        ),
      },
      {
        key: 'stack-notes',
        render: () => (
          <div
            style={{ width: dockSize, height: dockSize, borderRadius: Math.round(dockSize * 0.225) }}
            className="flex items-center justify-center bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-md ring-1 ring-white/25"
          >
            <StickyNote className="h-5 w-5" />
          </div>
        ),
      },
      ...systemApps.map((app) => ({
        key: app.id,
        render: () => <AppIcon appId={app.id} size={dockSize} />,
      })),
    ]
  }, [isMobile, dockSize])

  const centerIdx = Math.floor(dockSequence.length / 2)
  const isEntranceOrLater = stage !== 'init'
  const isAssemblyOrLater = stage === 'assembly' || stage === 'magnify' || stage === 'reveal'
  const isMagnify = stage === 'magnify'
  const isReveal = stage === 'reveal'

  return (
    <AnimatePresence>
      {!booted && (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: isReveal ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.48, ease: 'easeOut' }}
          style={{ background: wallpaper.background }}
          className="fixed inset-0 z-[10000] overflow-hidden text-white select-none"
          role="dialog"
          aria-label="SUBASH OS Startup"
        >
          {/* Subtle Blur & Dark Atmospheric Overlay */}
          <motion.div
            animate={{ opacity: isReveal ? 0 : 1 }}
            transition={{ duration: 0.45 }}
            className="absolute inset-0 bg-[#060916]/45 backdrop-blur-2xl"
            aria-hidden="true"
          />

          {/* Subtle Glowing Ambient Particles */}
          {!reducedMotion &&
            AMBIENT_PARTICLES.map((p, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: [0.15, 0.55, 0.2], scale: [0.9, 1.25, 1] }}
                transition={{
                  duration: 2.8,
                  delay: p.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                style={{ left: p.left, top: p.top, width: p.size, height: p.size }}
                className="pointer-events-none absolute rounded-full bg-sky-300/70 blur-[1px]"
                aria-hidden="true"
              />
            ))}

          {/* Skip Button */}
          <button
            type="button"
            onClick={finishBoot}
            className="absolute right-5 top-5 z-30 rounded-full border border-white/18 bg-white/10 px-3.5 py-1 text-[11px] font-medium text-white/85 backdrop-blur-md transition hover:bg-white/20 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            Skip
          </button>

          {/* Stage 1: Centered Identity */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: isReveal ? 0 : 1, y: isReveal ? -10 : 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="relative z-10 flex h-full flex-col items-center justify-center pb-20 text-center px-6"
          >
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-[20px] bg-gradient-to-br from-blue-500 via-indigo-600 to-violet-700 shadow-[0_20px_50px_rgba(59,130,246,0.35)] ring-1 ring-white/25">
              <svg viewBox="0 0 64 64" className="h-10 w-10" fill="none" aria-hidden="true">
                <path
                  d="M41.5 22.5C41.5 18.9 37.5 16.5 32 16.5C26.5 16.5 22.5 19.1 22.5 23C22.5 27.1 26.7 28.8 32.5 30.2C38.4 31.6 42.5 33.4 42.5 38.5C42.5 43.3 37.9 46.5 31.8 46.5C25.5 46.5 21.5 43.4 21.5 39"
                  stroke="white"
                  strokeWidth="4.6"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-[0.18em] text-white">
              SUBASH P
            </h1>
            <p className="mt-1 text-xs font-semibold tracking-[0.26em] text-sky-300 uppercase">
              DEVELOPER OS
            </p>
            <p className="mt-4 text-xs text-slate-300/90 animate-pulse">
              Initializing Developer Environment...
            </p>
          </motion.div>

          {/* Stages 2–4: Dock Icon Entrance, Horizontal Dock Assembly & Magnification */}
          <div className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex justify-center px-3 overflow-visible">
            <div className="relative flex items-end gap-1 px-2.5 py-1.5 overflow-visible">
              {/* Expanding Translucent Dock Shelf (Stage 3) */}
              <motion.div
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{
                  scaleX: isAssemblyOrLater ? 1 : 0,
                  opacity: isAssemblyOrLater ? 1 : 0,
                }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: 'center center' }}
                className="mac-dock absolute inset-0 rounded-[22px]"
                aria-hidden="true"
              >
                <div className="pointer-events-none absolute inset-x-4 bottom-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
              </motion.div>

              {/* Assembling Existing Dock Icons */}
              {dockSequence.map((item, idx) => {
                const distFromCenter = Math.abs(idx - centerIdx)
                const dirX = idx < centerIdx ? -1 : idx > centerIdx ? 1 : 0
                const spreadX = isMobile ? dirX * (40 + distFromCenter * 22) : dirX * (60 + distFromCenter * 28)
                const spreadY = isMobile ? -120 - (idx % 2) * 50 : -160 - (idx % 3) * 65
                const initRotate = dirX * (6 + (idx % 3) * 4)

                // Stage 4: Center-outward magnification wave
                let magScale = 1
                let magLift = 0
                if (isMagnify) {
                  if (distFromCenter === 0) {
                    magScale = 1.42
                    magLift = -18
                  } else if (distFromCenter === 1) {
                    magScale = 1.28
                    magLift = -11
                  } else if (distFromCenter === 2) {
                    magScale = 1.14
                    magLift = -5
                  }
                }

                return (
                  <motion.div
                    key={item.key}
                    initial={{
                      opacity: 0,
                      scale: 0.4,
                      x: spreadX,
                      y: spreadY,
                      rotate: initRotate,
                    }}
                    animate={
                      isEntranceOrLater
                        ? {
                            opacity: 1,
                            scale: magScale,
                            x: 0,
                            y: magLift,
                            rotate: 0,
                          }
                        : {
                            opacity: 0,
                            scale: 0.4,
                            x: spreadX,
                            y: spreadY,
                            rotate: initRotate,
                          }
                    }
                    transition={{
                      type: 'spring',
                      stiffness: 260,
                      damping: 22,
                      delay: isAssemblyOrLater ? 0 : idx * 0.038,
                    }}
                    style={{ transformOrigin: 'center bottom' }}
                    className={cn(
                      'relative p-0.5 shrink-0',
                      distFromCenter === 0 && isMagnify ? 'z-30' : 'z-10',
                    )}
                  >
                    {item.render()}
                  </motion.div>
                )
              })}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
