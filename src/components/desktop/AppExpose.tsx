import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { APP_MAP } from '../../data/apps'
import { useOSStore } from '../../store/useOSStore'
import { DIALOG_SPRING, REDUCED_TRANSITION } from '../../utils/motionPresets'
import { AppIcon } from '../icons/AppIcon'

export const AppExpose: React.FC = () => {
  const exposeAppId = useOSStore((s) => s.exposeAppId)
  const setExposeAppId = useOSStore((s) => s.setExposeAppId)
  const windows = useOSStore((s) => s.windows)
  const spaces = useOSStore((s) => s.spaces)
  const focusWindow = useOSStore((s) => s.focusWindow)
  const closeWindow = useOSStore((s) => s.closeWindow)
  const openApp = useOSStore((s) => s.openApp)
  const reducedMotion = useOSStore((s) => s.reducedMotion)

  const matchingWindows = exposeAppId
    ? Object.values(windows).filter((w) => w.isOpen && w.appId === exposeAppId)
    : []
  const meta = exposeAppId ? APP_MAP[exposeAppId] : null

  return (
    <AnimatePresence>
      {exposeAppId && meta && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.1 : 0.18 }}
          onClick={() => setExposeAppId(null)}
          className="fixed inset-0 z-[9160] flex flex-col items-center justify-center bg-[#040711]/72 p-6 backdrop-blur-2xl select-none"
          role="dialog"
          aria-label={`App Exposé: ${meta.name}`}
        >
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            transition={reducedMotion ? REDUCED_TRANSITION : DIALOG_SPRING}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl text-center"
          >
            <div className="mb-6 flex flex-col items-center gap-2">
              <AppIcon appId={exposeAppId} size={52} />
              <h2 className="text-base font-semibold text-white">{meta.name} — App Exposé</h2>
              <p className="text-xs text-slate-300">
                {matchingWindows.length} open window{matchingWindows.length === 1 ? '' : 's'} across all spaces
              </p>
            </div>

            {matchingWindows.length === 0 ? (
              <div className="mx-auto max-w-sm rounded-2xl border border-white/15 bg-white/[0.06] p-6">
                <p className="text-xs text-slate-300">No open windows for {meta.name}.</p>
                <button
                  type="button"
                  onClick={() => openApp(exposeAppId)}
                  className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
                >
                  Launch {meta.name}
                </button>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {matchingWindows.map((win) => {
                  const spaceName = spaces.find((s) => s.id === win.spaceId)?.name ?? 'Desktop'
                  return (
                    <div
                      key={win.id}
                      onClick={() => focusWindow(win.id)}
                      className="group relative cursor-pointer rounded-2xl border border-white/18 bg-slate-900/75 p-4 text-left shadow-2xl transition hover:border-sky-400/70"
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          closeWindow(win.id)
                        }}
                        aria-label={`Close ${win.title}`}
                        className="absolute right-3 top-3 rounded-full bg-white/10 p-1 text-slate-300 opacity-0 group-hover:opacity-100 hover:bg-rose-500 hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                      <div className="text-sm font-semibold text-white">{win.title}</div>
                      <div className="mt-0.5 text-[11px] text-sky-300">
                        {spaceName} {win.isMinimized ? '· Minimized' : ''}
                      </div>
                      <div className="mt-3 flex h-20 items-center justify-center rounded-xl border border-white/10 bg-black/25 text-xs text-slate-400">
                        Click to focus window
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
