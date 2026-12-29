import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Layers, Plus, X } from 'lucide-react'
import { APP_MAP } from '../../data/apps'
import { useOSStore } from '../../store/useOSStore'
import { cn } from '../../utils/cn'
import { POPOVER_TRANSITION, REDUCED_TRANSITION } from '../../utils/motionPresets'
import { AppIcon } from '../icons/AppIcon'
import { osDialog } from '../ui/DialogProvider'

export const StageManager: React.FC = () => {
  const enabled = useOSStore((s) => s.stageManagerEnabled)
  const groups = useOSStore((s) => s.stageGroups)
  const activeGroupId = useOSStore((s) => s.activeStageGroupId)
  const windows = useOSStore((s) => s.windows)
  const activateStageGroup = useOSStore((s) => s.activateStageGroup)
  const createStageGroup = useOSStore((s) => s.createStageGroup)
  const removeAppFromStageGroup = useOSStore((s) => s.removeAppFromStageGroup)
  const openApp = useOSStore((s) => s.openApp)
  const reducedMotion = useOSStore((s) => s.reducedMotion)

  const [collapsed, setCollapsed] = useState(false)

  const handleCreateGroup = async () => {
    const name = await osDialog.prompt({
      title: 'New Stage Group',
      label: 'Group Name',
      placeholder: 'e.g. AI Laboratory',
      confirmLabel: 'Create',
      validate: (v) => (!v.trim() ? 'Group name cannot be empty.' : null),
    })
    if (name) {
      createStageGroup(name)
      osDialog.toast({ title: 'Stage Group Created', message: name, tone: 'success' })
    }
  }

  return (
    <AnimatePresence>
      {enabled && (
        <motion.aside
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -24 }}
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -24 }}
          transition={reducedMotion ? REDUCED_TRANSITION : POPOVER_TRANSITION}
          className={cn(
            'fixed left-3 top-11 bottom-24 z-[7400] hidden md:flex flex-col justify-center gap-2.5 pointer-events-none transition-[width] duration-200',
            collapsed ? 'w-9' : 'w-36',
          )}
          aria-label="Stage Manager"
        >
          {collapsed ? (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              title="Expand Stage Manager"
              aria-label="Expand Stage Manager"
              className="mac-glass pointer-events-auto flex h-24 w-9 flex-col items-center justify-center gap-1 rounded-2xl border border-white/18 text-slate-200 hover:bg-white/15"
            >
              <ChevronRight className="h-4 w-4" />
              <Layers className="h-3.5 w-3.5 text-sky-400" />
            </button>
          ) : (
            <div className="mac-glass pointer-events-auto flex max-h-full flex-col gap-2 overflow-y-auto rounded-2xl border border-white/18 p-2">
              <div className="flex items-center justify-between px-1">
                <span className="flex items-center gap-1 text-[10px] font-semibold tracking-wider text-slate-300 uppercase">
                  <Layers className="h-3 w-3 text-sky-400" />
                  Stage
                </span>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={handleCreateGroup}
                    aria-label="Create Stage Group"
                    className="rounded p-0.5 text-slate-300 hover:bg-white/15"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCollapsed(true)}
                    aria-label="Collapse Stage Manager"
                    className="rounded p-0.5 text-slate-300 hover:bg-white/15"
                  >
                    <ChevronLeft className="h-3 w-3" />
                  </button>
                </div>
              </div>

              {groups.map((grp) => {
                const active = grp.id === activeGroupId
                return (
                  <div
                    key={grp.id}
                    onClick={() => activateStageGroup(grp.id)}
                    className={cn(
                      'cursor-pointer rounded-xl border p-2 transition',
                      active
                        ? 'border-blue-400/60 bg-blue-500/20'
                        : 'border-white/10 bg-white/5 hover:bg-white/12',
                    )}
                  >
                    <div className="truncate text-[10px] font-semibold text-white">{grp.name}</div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {grp.appIds.map((id) => {
                        const isOpen = Boolean(windows[id]?.isOpen)
                        return (
                          <div key={id} className="group relative">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                openApp(id)
                              }}
                              title={APP_MAP[id]?.name}
                              className="block transition-transform hover:scale-110"
                            >
                              <AppIcon appId={id} size={24} />
                            </button>
                            {isOpen && (
                              <span
                                className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-sky-400"
                                aria-hidden="true"
                              />
                            )}
                            {grp.appIds.length > 1 && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  removeAppFromStageGroup(grp.id, id)
                                }}
                                aria-label={`Remove ${APP_MAP[id]?.name}`}
                                className="absolute -right-1 -top-1 hidden h-3 w-3 items-center justify-center rounded-full bg-rose-500 text-white group-hover:flex"
                              >
                                <X className="h-2 w-2" />
                              </button>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
