import React, { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FolderPlus, Pencil, Search, X } from 'lucide-react'
import { APPS, APP_MAP } from '../../data/apps'
import { useOSStore } from '../../store/useOSStore'
import type { AppId } from '../../types/os'
import { AppIcon } from '../icons/AppIcon'
import { osDialog } from '../ui/DialogProvider'

export const Launchpad: React.FC = () => {
  const launchpadOpen = useOSStore((s) => s.launchpadOpen)
  const setLaunchpadOpen = useOSStore((s) => s.setLaunchpadOpen)
  const openApp = useOSStore((s) => s.openApp)
  const launchpadFolders = useOSStore((s) => s.launchpadFolders)
  const createLaunchpadFolder = useOSStore((s) => s.createLaunchpadFolder)
  const renameLaunchpadFolder = useOSStore((s) => s.renameLaunchpadFolder)
  const addAppToLaunchpadFolder = useOSStore((s) => s.addAppToLaunchpadFolder)
  const removeAppFromLaunchpadFolder = useOSStore((s) => s.removeAppFromLaunchpadFolder)
  const reducedMotion = useOSStore((s) => s.reducedMotion)

  const [query, setQuery] = useState('')
  const [openFolderId, setOpenFolderId] = useState<string | null>(null)
  const [draggedAppId, setDraggedAppId] = useState<AppId | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (launchpadOpen) {
      setTimeout(() => inputRef.current?.focus(), 30)
    }
  }, [launchpadOpen])

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return APPS
    return APPS.filter(
      (app) =>
        app.name.toLowerCase().includes(q) ||
        app.subtitle.toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q),
    )
  }, [query])

  const activeFolder = launchpadFolders.find((f) => f.id === openFolderId) ?? null

  const handleClose = () => {
    setQuery('')
    setOpenFolderId(null)
    setLaunchpadOpen(false)
  }

  const handleCreateFolder = async (e: React.MouseEvent) => {
    e.stopPropagation()
    const name = await osDialog.prompt({
      title: 'New Launchpad Folder',
      label: 'Folder Name',
      placeholder: 'e.g. Research Tools',
      confirmLabel: 'Create',
      validate: (v) => (!v.trim() ? 'Folder name cannot be empty.' : null),
    })
    if (name) {
      createLaunchpadFolder(name)
      osDialog.toast({ title: 'Folder Created', message: name, tone: 'success' })
    }
  }

  const handleRenameFolder = async (id: string, current: string) => {
    const next = await osDialog.prompt({
      title: 'Rename Folder',
      label: 'Folder Name',
      initialValue: current,
      confirmLabel: 'Rename',
      validate: (v) => (!v.trim() ? 'Folder name cannot be empty.' : null),
    })
    if (next) renameLaunchpadFolder(id, next)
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
          className="fixed inset-0 z-[9100] flex flex-col items-center bg-[#060916]/76 px-6 pt-12 pb-20 backdrop-blur-2xl overflow-y-auto"
          role="dialog"
          aria-label="Launchpad"
        >
          {/* Top Search & New Folder Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="mb-8 flex w-full max-w-md items-center gap-2.5"
          >
            <div className="flex flex-1 items-center gap-2 rounded-xl border border-white/18 bg-white/10 px-3.5 py-2 text-white shadow-xl">
              <Search className="h-4 w-4 text-slate-300" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Launchpad apps…"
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
            <button
              type="button"
              onClick={handleCreateFolder}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/18 bg-white/10 px-3 py-2 text-xs font-medium text-white hover:bg-white/20"
            >
              <FolderPlus className="h-4 w-4 text-sky-300" />
              <span className="hidden sm:inline">New Folder</span>
            </button>
          </div>

          {/* Launchpad Folders Row (when not searching) */}
          {!query && launchpadFolders.length > 0 && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="mb-8 grid w-full max-w-4xl grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5"
            >
              {launchpadFolders.map((folder) => (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => setOpenFolderId(folder.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (draggedAppId) {
                      addAppToLaunchpadFolder(folder.id, draggedAppId)
                      setDraggedAppId(null)
                      osDialog.toast({
                        title: 'Added to Folder',
                        message: `${APP_MAP[draggedAppId]?.name} → ${folder.name}`,
                        tone: 'success',
                      })
                    }
                  }}
                  className="group flex flex-col items-center gap-2 rounded-2xl border border-white/12 bg-white/8 p-3 transition hover:bg-white/14"
                >
                  <div className="grid h-14 w-14 grid-cols-2 gap-1 rounded-2xl bg-black/25 p-1.5 ring-1 ring-white/15">
                    {folder.appIds.slice(0, 4).map((id) => (
                      <AppIcon key={id} appId={id} size={20} />
                    ))}
                  </div>
                  <span className="truncate max-w-full text-xs font-medium text-white">
                    {folder.name}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* All Apps Grid */}
          {filteredApps.length === 0 ? (
            <div className="mt-12 text-sm text-slate-300">No applications match “{query}”.</div>
          ) : (
            <div
              onClick={(e) => e.stopPropagation()}
              className="grid w-full max-w-4xl grid-cols-3 gap-x-8 gap-y-8 sm:grid-cols-4 md:grid-cols-6"
            >
              {filteredApps.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  draggable
                  onDragStart={() => setDraggedAppId(app.id)}
                  onDragEnd={() => setDraggedAppId(null)}
                  onClick={() => {
                    setQuery('')
                    openApp(app.id)
                  }}
                  className="group flex flex-col items-center gap-2 rounded-2xl p-2 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  <div className="transition-transform duration-150 group-hover:scale-108 group-active:scale-95">
                    <AppIcon appId={app.id} size={62} />
                  </div>
                  <div className="text-center">
                    <div className="text-[12px] font-medium text-white drop-shadow">{app.name}</div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Expanded Folder Overlay */}
          <AnimatePresence>
            {activeFolder && (
              <motion.div
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                onClick={() => setOpenFolderId(null)}
                className="fixed inset-0 z-[9120] flex items-center justify-center bg-black/45 p-4 backdrop-blur-md"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="mac-dialog w-full max-w-md border border-white/20 p-5 text-white"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-semibold">{activeFolder.name}</h3>
                      <button
                        type="button"
                        onClick={() => handleRenameFolder(activeFolder.id, activeFolder.name)}
                        aria-label="Rename Folder"
                        className="rounded p-1 text-slate-300 hover:bg-white/10"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOpenFolderId(null)}
                      aria-label="Close Folder"
                      className="rounded-full bg-white/10 p-1 hover:bg-white/20"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {activeFolder.appIds.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-400">
                      Drag any app onto this folder in Launchpad to add it.
                    </p>
                  ) : (
                    <div className="grid grid-cols-3 gap-4">
                      {activeFolder.appIds.map((id) => {
                        const meta = APP_MAP[id]
                        if (!meta) return null
                        return (
                          <div key={id} className="group relative flex flex-col items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setOpenFolderId(null)
                                openApp(id)
                              }}
                              className="flex flex-col items-center gap-1.5"
                            >
                              <AppIcon appId={id} size={52} />
                              <span className="text-[11px] font-medium">{meta.name}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => removeAppFromLaunchpadFolder(activeFolder.id, id)}
                              aria-label={`Remove ${meta.name}`}
                              className="absolute -right-1 -top-1 hidden h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-white group-hover:flex"
                            >
                              <X className="h-2.5 w-2.5" />
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
