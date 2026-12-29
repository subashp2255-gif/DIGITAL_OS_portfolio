import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRightLeft, Pencil, Plus, Trash2, X } from 'lucide-react'
import { APP_MAP } from '../../data/apps'
import { WALLPAPERS } from '../../data/wallpapers'
import { useOSStore } from '../../store/useOSStore'
import { cn } from '../../utils/cn'
import { AppIcon } from '../icons/AppIcon'
import { osDialog } from '../ui/DialogProvider'

export const MissionControl: React.FC = () => {
  const open = useOSStore((s) => s.missionControlOpen)
  const setOpen = useOSStore((s) => s.setMissionControlOpen)
  const windows = useOSStore((s) => s.windows)
  const focusWindow = useOSStore((s) => s.focusWindow)
  const closeWindow = useOSStore((s) => s.closeWindow)
  const openApp = useOSStore((s) => s.openApp)
  const spaces = useOSStore((s) => s.spaces)
  const activeSpaceId = useOSStore((s) => s.activeSpaceId)
  const switchSpace = useOSStore((s) => s.switchSpace)
  const createSpace = useOSStore((s) => s.createSpace)
  const renameSpace = useOSStore((s) => s.renameSpace)
  const deleteSpace = useOSStore((s) => s.deleteSpace)
  const moveWindowToSpace = useOSStore((s) => s.moveWindowToSpace)
  const wallpaperId = useOSStore((s) => s.wallpaperId)
  const reducedMotion = useOSStore((s) => s.reducedMotion)

  const spaceWindows = Object.values(windows).filter(
    (w) => w.isOpen && w.spaceId === activeSpaceId,
  )
  const wallpaper = WALLPAPERS.find((w) => w.id === wallpaperId) ?? WALLPAPERS[0]
  const activeSpace = spaces.find((s) => s.id === activeSpaceId) ?? spaces[0]

  const handleCreateSpace = async () => {
    const name = await osDialog.prompt({
      title: 'New Virtual Desktop',
      label: 'Desktop Name',
      placeholder: 'e.g. Research Space',
      confirmLabel: 'Create Desktop',
      validate: (v) => (!v.trim() ? 'Desktop name cannot be empty.' : null),
    })
    if (name) createSpace(name)
  }

  const handleRenameSpace = async (id: string, current: string) => {
    const next = await osDialog.prompt({
      title: 'Rename Virtual Desktop',
      label: 'Desktop Name',
      initialValue: current,
      confirmLabel: 'Rename',
      validate: (v) => (!v.trim() ? 'Desktop name cannot be empty.' : null),
    })
    if (next) renameSpace(id, next)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[9150] flex flex-col bg-[#040711]/75 backdrop-blur-2xl select-none"
          role="dialog"
          aria-label="Mission Control"
        >
          {/* Virtual Desktops Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-wrap items-center justify-center gap-3 border-b border-white/12 bg-black/25 px-6 py-4"
          >
            {spaces.map((space) => {
              const active = activeSpaceId === space.id
              const count = Object.values(windows).filter(
                (w) => w.isOpen && w.spaceId === space.id,
              ).length
              return (
                <div
                  key={space.id}
                  className={cn(
                    'group relative flex flex-col items-center gap-1.5 rounded-xl p-1.5 transition',
                    active ? 'bg-white/14' : 'opacity-75 hover:opacity-100',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => switchSpace(space.id)}
                    className="flex flex-col items-center gap-1.5 focus:outline-none"
                  >
                    <div
                      style={{ background: wallpaper.background }}
                      className={cn(
                        'relative flex h-14 w-28 items-end justify-end rounded-lg p-1.5 ring-2 transition',
                        active ? 'ring-sky-400' : 'ring-white/25',
                      )}
                    >
                      {count > 0 && (
                        <span className="rounded bg-black/55 px-1.5 py-0.5 text-[9.5px] font-medium text-white">
                          {count} win
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-medium text-white">{space.name}</span>
                  </button>

                  {/* Rename / Delete Empty Space */}
                  <div className="absolute -top-1 -right-1 flex gap-0.5 opacity-0 transition group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => handleRenameSpace(space.id, space.name)}
                      aria-label={`Rename ${space.name}`}
                      className="rounded-full bg-slate-800/90 p-1 text-slate-200 hover:bg-blue-600"
                    >
                      <Pencil className="h-2.5 w-2.5" />
                    </button>
                    {spaces.length > 1 && count === 0 && (
                      <button
                        type="button"
                        onClick={() => deleteSpace(space.id)}
                        aria-label={`Delete ${space.name}`}
                        className="rounded-full bg-slate-800/90 p-1 text-slate-200 hover:bg-rose-600"
                      >
                        <Trash2 className="h-2.5 w-2.5" />
                      </button>
                    )}
                  </div>
                </div>
              )
            })}

            <button
              type="button"
              onClick={handleCreateSpace}
              className="flex h-14 w-20 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-white/25 bg-white/5 text-[11px] text-slate-200 transition hover:bg-white/12"
            >
              <Plus className="h-4 w-4" />
              <span>Add</span>
            </button>
          </div>

          {/* Open Windows Overview */}
          <div className="mac-scroll flex-1 overflow-y-auto p-8">
            <div className="mx-auto mb-5 flex max-w-5xl items-center justify-between">
              <h2 className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
                {activeSpace?.name} — {spaceWindows.length} Open Window{spaceWindows.length === 1 ? '' : 's'}
              </h2>
            </div>

            {spaceWindows.length === 0 ? (
              <div
                onClick={(e) => e.stopPropagation()}
                className="mx-auto mt-10 flex max-w-md flex-col items-center rounded-2xl border border-white/14 bg-white/[0.06] p-8 text-center"
              >
                <p className="text-sm font-medium text-white">
                  No open windows in {activeSpace?.name}
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  Launch an application or switch desktops above.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => openApp('finder')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-500"
                  >
                    <Plus className="h-3.5 w-3.5" /> Open Finder
                  </button>
                  <button
                    type="button"
                    onClick={() => openApp('architecture')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3.5 py-2 text-xs font-medium text-white hover:bg-white/22"
                  >
                    Architecture Lab
                  </button>
                </div>
              </div>
            ) : (
              <div className="mx-auto grid max-w-5xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {spaceWindows.map((win) => {
                  const meta = APP_MAP[win.appId]
                  return (
                    <motion.div
                      key={win.id}
                      initial={reducedMotion ? false : { scale: 0.93, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      onClick={(e) => {
                        e.stopPropagation()
                        focusWindow(win.id)
                      }}
                      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/16 bg-slate-900/75 p-4 shadow-2xl transition hover:border-sky-400/60 hover:bg-slate-800/80"
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          closeWindow(win.id)
                        }}
                        aria-label={`Close ${win.title}`}
                        className="absolute right-3 top-3 rounded-full bg-white/10 p-1 text-slate-300 opacity-0 transition group-hover:opacity-100 hover:bg-rose-500 hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>

                      <div className="flex items-center gap-3">
                        <AppIcon appId={win.appId} size={42} />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-white">{win.title}</div>
                          <div className="truncate text-[11px] text-slate-400">
                            {meta?.subtitle} {win.isMinimized ? '· Minimized' : ''}
                          </div>
                        </div>
                      </div>

                      {/* Move to Desktop */}
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-[11px]"
                      >
                        <span className="flex items-center gap-1 text-slate-300">
                          <ArrowRightLeft className="h-3 w-3" /> Move to:
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {spaces
                            .filter((s) => s.id !== activeSpaceId)
                            .map((s) => (
                              <button
                                key={s.id}
                                type="button"
                                onClick={() => moveWindowToSpace(win.id, s.id)}
                                className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-slate-200 hover:bg-blue-600 hover:text-white"
                              >
                                {s.name.replace(' Space', '')}
                              </button>
                            ))}
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
