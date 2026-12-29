import React, { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FileText, FolderKanban, StickyNote } from 'lucide-react'
import { APPS } from '../../data/apps'
import { useOSStore } from '../../store/useOSStore'
import { cn } from '../../utils/cn'
import { AppIcon, LaunchpadIcon } from '../icons/AppIcon'

type Phase = 'brand' | 'flight' | 'dock' | 'wave' | 'reveal'

interface FlightVector {
  x0: number
  y0: number
  xm: number
  ym: number
  rotZ: number
  rotY: number
}

function getCurvedFlightVector(idx: number, total: number, isMobile: boolean): FlightVector {
  const spreadScale = isMobile ? 0.55 : 1
  const patterns: Array<[number, number, number]> = [
    [-520, -340, -18],
    [540, -310, 16],
    [-600, -90, -14],
    [600, -110, 14],
    [-360, -440, -12],
    [380, -430, 12],
    [-480, -240, -16],
    [480, -250, 16],
  ]
  const [px, py, rz] = patterns[idx % patterns.length]
  const centerBias = (idx - total / 2) * 14
  const x0 = Math.round(px * spreadScale + centerBias)
  const y0 = Math.round(py * spreadScale)
  // Curved arc midpoint
  const xm = Math.round(x0 * 0.42 + (idx % 2 === 0 ? -45 : 45))
  const ym = Math.round(y0 * 0.58 - 55)
  return {
    x0,
    y0,
    xm,
    ym,
    rotZ: rz,
    rotY: idx % 2 === 0 ? -24 : 24,
  }
}

export const BootScreen: React.FC = () => {
  const booted = useOSStore((s) => s.booted)
  const finishBoot = useOSStore((s) => s.finishBoot)
  const dockSize = useOSStore((s) => s.dockSize)
  const reducedMotion = useOSStore((s) => s.reducedMotion)

  const [phase, setPhase] = useState<Phase>('brand')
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
      setTimeout(() => setPhase('flight'), 1050),
      setTimeout(() => setPhase('dock'), 2150),
      setTimeout(() => setPhase('wave'), 2650),
      setTimeout(() => setPhase('reveal'), 3250),
      setTimeout(() => finishBoot(), 3700),
    ]

    return () => timers.forEach(clearTimeout)
  }, [booted, finishBoot, reducedMotion])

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
  const isFlightOrLater = phase !== 'brand'
  const isDockOrLater = phase === 'dock' || phase === 'wave' || phase === 'reveal'
  const isWave = phase === 'wave'
  const isReveal = phase === 'reveal'

  return (
    <AnimatePresence>
      {!booted && (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: isReveal ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          style={{ perspective: 1100 }}
          className="fixed inset-0 z-[10000] overflow-hidden bg-[#07091a] text-white select-none"
          role="dialog"
          aria-label="SUBASH OS Startup"
        >
          {/* Animated Purple, Indigo & Deep-Blue Aurora Gradient */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(120% 90% at 18% 20%, rgba(168, 85, 247, 0.42) 0%, transparent 55%), radial-gradient(100% 85% at 82% 22%, rgba(79, 70, 229, 0.48) 0%, transparent 56%), radial-gradient(100% 90% at 50% 88%, rgba(37, 99, 235, 0.36) 0%, transparent 58%), linear-gradient(145deg, #050714 0%, #131136 50%, #1e1344 100%)',
            }}
            aria-hidden="true"
          />

          {/* Flowing Aurora Light Ribbons */}
          {!reducedMotion && (
            <>
              <motion.div
                animate={{
                  x: ['-6%', '6%', '-6%'],
                  y: ['-4%', '5%', '-4%'],
                  scale: [1, 1.08, 1],
                }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -left-1/4 -top-1/4 h-[75vh] w-[75vw] rounded-full bg-gradient-to-br from-fuchsia-500/22 via-purple-600/18 to-transparent blur-3xl"
                aria-hidden="true"
              />
              <motion.div
                animate={{
                  x: ['5%', '-6%', '5%'],
                  y: ['4%', '-5%', '4%'],
                  scale: [1.05, 0.96, 1.05],
                }}
                transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -right-1/4 -bottom-1/4 h-[75vh] w-[75vw] rounded-full bg-gradient-to-tl from-blue-500/24 via-indigo-500/18 to-transparent blur-3xl"
                aria-hidden="true"
              />
            </>
          )}

          {/* Elegant Skip Button */}
          <button
            type="button"
            onClick={finishBoot}
            className="absolute right-5 top-5 z-40 rounded-full border border-white/18 bg-white/8 px-3.5 py-1 text-[11px] font-medium text-white/85 backdrop-blur-md transition hover:bg-white/18 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            Skip
          </button>

          {/* Phase 1: SP Monogram & Personal Brand Reveal (fades out cleanly before icon flight) */}
          <AnimatePresence>
            {phase === 'brand' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.36, ease: 'easeOut' }}
                className="relative z-20 flex h-full flex-col items-center justify-center px-6 text-center"
              >
                {/* Glass SP Monogram */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.84 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="flex h-24 w-24 items-center justify-center rounded-[26px] border border-white/25 bg-white/10 shadow-[0_24px_60px_rgba(79,70,229,0.45),inset_0_1px_1px_rgba(255,255,255,0.35)] backdrop-blur-2xl"
                >
                  <div className="flex items-center text-3xl font-bold tracking-tight">
                    <motion.span
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.35, delay: 0.12 }}
                      className="bg-gradient-to-b from-white to-sky-200 bg-clip-text text-transparent"
                    >
                      S
                    </motion.span>
                    <motion.span
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.35, delay: 0.22 }}
                      className="bg-gradient-to-b from-sky-200 to-violet-300 bg-clip-text text-transparent"
                    >
                      P
                    </motion.span>
                  </div>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.28 }}
                  className="mt-5 text-2xl sm:text-3xl font-semibold tracking-[0.22em] text-white"
                >
                  SUBASH P
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.38 }}
                  className="mt-1.5 text-[11px] font-semibold tracking-[0.32em] text-sky-200/85 uppercase"
                >
                  DEVELOPER OS
                </motion.p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Phases 2–4: Curved Icon Flight -> Dock Materialization -> Magnification Wave */}
          <div className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex justify-center px-3 overflow-visible">
            <div className="relative flex items-end gap-1 px-2.5 py-1.5 overflow-visible">
              {/* Materializing Translucent Glass Dock Shelf */}
              <motion.div
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{
                  scaleX: isDockOrLater ? 1 : 0,
                  opacity: isDockOrLater ? 1 : 0,
                }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: 'center center' }}
                className="mac-dock absolute inset-0 rounded-[22px]"
                aria-hidden="true"
              >
                <div className="pointer-events-none absolute inset-x-4 bottom-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
              </motion.div>

              {/* Choreographed Curved-Trajectory Icons */}
              {dockSequence.map((item, idx) => {
                const vec = getCurvedFlightVector(idx, dockSequence.length, isMobile)
                const distFromCenter = Math.abs(idx - centerIdx)

                let magScale = 1
                let magLift = 0
                if (isWave) {
                  if (distFromCenter === 0) {
                    magScale = 1.44
                    magLift = -19
                  } else if (distFromCenter === 1) {
                    magScale = 1.28
                    magLift = -12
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
                      scale: 0.35,
                      x: vec.x0,
                      y: vec.y0,
                      rotateZ: vec.rotZ,
                      rotateY: vec.rotY,
                    }}
                    animate={
                      isWave
                        ? {
                            opacity: 1,
                            scale: magScale,
                            x: 0,
                            y: magLift,
                            rotateZ: 0,
                            rotateY: 0,
                          }
                        : isFlightOrLater
                          ? {
                              opacity: [0, 1, 1],
                              scale: [0.35, 1.06, 1],
                              x: [vec.x0, vec.xm, 0],
                              y: [vec.y0, vec.ym, 0],
                              rotateZ: [vec.rotZ, vec.rotZ * 0.35, 0],
                              rotateY: [vec.rotY, 0, 0],
                            }
                          : {
                              opacity: 0,
                              scale: 0.35,
                              x: vec.x0,
                              y: vec.y0,
                              rotateZ: vec.rotZ,
                              rotateY: vec.rotY,
                            }
                    }
                    transition={
                      isWave
                        ? {
                            type: 'spring',
                            stiffness: 290,
                            damping: 22,
                            delay: distFromCenter * 0.03,
                          }
                        : {
                            duration: 0.85,
                            delay: idx * 0.055,
                            ease: [0.22, 1, 0.36, 1],
                          }
                    }
                    style={{ transformOrigin: 'center bottom' }}
                    className={cn(
                      'relative p-0.5 shrink-0',
                      isWave && distFromCenter === 0 ? 'z-30' : 'z-10',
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
