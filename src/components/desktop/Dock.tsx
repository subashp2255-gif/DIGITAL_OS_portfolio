import React, { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Eye, FolderKanban, FileText, StickyNote, X } from 'lucide-react'
import { APPS } from '../../data/apps'
import { PROJECTS } from '../../data/projects'
import { useOSStore } from '../../store/useOSStore'
import type { AppId } from '../../types/os'
import { cn } from '../../utils/cn'
import { POPOVER_TRANSITION, REDUCED_TRANSITION } from '../../utils/motionPresets'
import { AppIcon, LaunchpadIcon } from '../icons/AppIcon'

type StackKey = 'projects' | 'documents' | 'notes'
type StackViewMode = 'fan' | 'grid' | 'list'

export const Dock: React.FC = () => {
  const windows = useOSStore((s) => s.windows)
  const activeWindowId = useOSStore((s) => s.activeWindowId)
  const openApp = useOSStore((s) => s.openApp)
  const focusWindow = useOSStore((s) => s.focusWindow)
  const openContextMenu = useOSStore((s) => s.openContextMenu)
  const bouncingAppId = useOSStore((s) => s.bouncingAppId)
  const setLaunchpadOpen = useOSStore((s) => s.setLaunchpadOpen)
  const setQuickLookItem = useOSStore((s) => s.setQuickLookItem)
  const journalNotes = useOSStore((s) => s.journalNotes)
  const reducedMotion = useOSStore((s) => s.reducedMotion)
  const dockMagnification = useOSStore((s) => s.dockMagnification)
  const dockSize = useOSStore((s) => s.dockSize)
  const dockAutoHide = useOSStore((s) => s.dockAutoHide)

  const [mouseX, setMouseX] = useState<number | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [dockRevealed, setDockRevealed] = useState(false)
  const [openStack, setOpenStack] = useState<StackKey | null>(null)
  const [stackView, setStackView] = useState<StackViewMode>('grid')
  const dockRef = useRef<HTMLDivElement>(null)

  const mainApps = APPS.filter((a) => a.pinnedInDock && a.category !== 'System')
  const systemApps = APPS.filter((a) => a.pinnedInDock && a.category === 'System')

  const handleAppClick = (appId: AppId) => {
    setOpenStack(null)
    const win = windows[appId]
    if (win && win.isOpen) {
      focusWindow(appId)
    } else {
      openApp(appId)
    }
  }

  const stackItems =
    openStack === 'projects'
      ? PROJECTS.map((p) => ({
          id: p.id,
          title: p.name,
          subtitle: p.category,
          onOpen: () => openApp('projects', { projectId: p.id }),
          onQuickLook: () =>
            setQuickLookItem({
              id: p.id,
              title: p.name,
              kind: 'Project',
              subtitle: p.category,
              projectId: p.id,
              appId: 'projects',
            }),
        }))
      : openStack === 'documents'
        ? [
            {
              id: 'doc-resume',
              title: 'Subash_P_Resume.pdf',
              subtitle: 'Resume Preview',
              onOpen: () => openApp('resume'),
              onQuickLook: () =>
                setQuickLookItem({
                  id: 'doc-resume',
                  title: 'Subash_P_Resume.pdf',
                  kind: 'Document',
                  subtitle: 'Resume',
                  appId: 'resume',
                }),
            },
            {
              id: 'doc-about',
              title: 'Academic_Summary.md',
              subtitle: 'B.Tech AI & Data Science @ BIT',
              onOpen: () => openApp('about'),
              onQuickLook: () =>
                setQuickLookItem({
                  id: 'doc-about',
                  title: 'Academic_Summary.md',
                  kind: 'Document',
                  subtitle: 'BIT · Expected 2029 · CGPA 8.86',
                  appId: 'about',
                }),
            },
          ]
        : openStack === 'notes'
          ? journalNotes.slice(0, 6).map((n) => ({
              id: n.id,
              title: n.title,
              subtitle: n.category,
              onOpen: () => openApp('notes', { noteId: n.id }),
              onQuickLook: () =>
                setQuickLookItem({
                  id: n.id,
                  title: n.title,
                  kind: 'Note',
                  subtitle: n.category,
                  description: n.content,
                  appId: 'notes',
                }),
            }))
          : []

  const isHidden = dockAutoHide && !dockRevealed && !openStack

  return (
    <>
      {/* Auto-hide bottom hover trigger */}
      {dockAutoHide && (
        <div
          onMouseEnter={() => setDockRevealed(true)}
          className="fixed inset-x-0 bottom-0 z-[7490] h-3"
          aria-hidden="true"
        />
      )}

      <div
        onMouseLeave={() => setDockRevealed(false)}
        className={cn(
          'pointer-events-none fixed inset-x-0 bottom-3 z-[7500] flex justify-center px-3 transition-transform duration-300',
          isHidden && 'translate-y-24',
        )}
      >
        {/* Dock Stack Popover */}
        <AnimatePresence>
          {openStack && (
            <motion.div
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
              transition={reducedMotion ? REDUCED_TRANSITION : POPOVER_TRANSITION}
              className="mac-glass pointer-events-auto absolute bottom-20 right-6 sm:right-auto z-[7600] w-80 rounded-2xl border border-white/18 p-3.5 shadow-2xl"
            >
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-xs font-semibold capitalize text-white">
                  {openStack} Stack
                </span>
                <div className="flex items-center gap-1">
                  {(['fan', 'grid', 'list'] as const).map((vm) => (
                    <button
                      key={vm}
                      type="button"
                      onClick={() => setStackView(vm)}
                      className={cn(
                        'rounded px-1.5 py-0.5 text-[10px] capitalize',
                        stackView === vm
                          ? 'bg-blue-600 text-white'
                          : 'bg-white/10 text-slate-300',
                      )}
                    >
                      {vm}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setOpenStack(null)}
                    aria-label="Close Stack"
                    className="ml-1 rounded p-0.5 text-slate-300 hover:bg-white/15"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div
                className={cn(
                  'mac-scroll max-h-60 overflow-y-auto',
                  stackView === 'grid' && 'grid grid-cols-2 gap-1.5',
                  stackView === 'list' && 'space-y-1',
                  stackView === 'fan' && 'space-y-1.5',
                )}
              >
                {stackItems.map((item, idx) => (
                  <div
                    key={item.id}
                    style={
                      stackView === 'fan' && !reducedMotion
                        ? { transform: `translateX(${(idx % 2 === 0 ? -1 : 1) * 3}px)` }
                        : undefined
                    }
                    className="flex items-center justify-between gap-1.5 rounded-xl border border-white/10 bg-white/6 px-2.5 py-2 text-left transition hover:bg-white/14"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setOpenStack(null)
                        item.onOpen()
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="truncate text-[11.5px] font-medium text-white">
                        {item.title}
                      </div>
                      <div className="truncate text-[10px] text-slate-400">{item.subtitle}</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenStack(null)
                        item.onQuickLook()
                      }}
                      title="Quick Look"
                      aria-label={`Quick Look ${item.title}`}
                      className="rounded p-1 text-slate-300 hover:bg-white/15 hover:text-sky-300"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <nav
          ref={dockRef}
          onMouseMove={(e) => {
            if (!reducedMotion && dockMagnification) setMouseX(e.clientX)
          }}
          onMouseLeave={() => {
            setMouseX(null)
            setHoveredId(null)
          }}
          aria-label="Application Dock"
          className="mac-dock pointer-events-auto relative flex items-end gap-1 rounded-[22px] px-2.5 py-1.5 overflow-visible"
        >
          <div
            className="pointer-events-none absolute inset-x-4 bottom-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
            aria-hidden="true"
          />

          {/* Launchpad Trigger */}
          <DockSlot
            id="launchpad"
            label="Launchpad"
            mouseX={mouseX}
            reducedMotion={reducedMotion || !dockMagnification}
            isHovered={hoveredId === 'launchpad'}
            isOpen={false}
            isActive={false}
            isBouncing={false}
            onHover={() => setHoveredId('launchpad')}
            onClick={() => setLaunchpadOpen(true)}
          >
            <LaunchpadIcon size={dockSize} />
          </DockSlot>

          <div className="mx-1 mb-2.5 h-8 w-px bg-white/18 shrink-0" aria-hidden="true" />

          {mainApps.map((app) => {
            const win = windows[app.id]
            return (
              <DockAppButton
                key={app.id}
                appId={app.id}
                size={dockSize}
                label={app.name}
                mouseX={mouseX}
                reducedMotion={reducedMotion || !dockMagnification}
                isHovered={hoveredId === app.id}
                isOpen={Boolean(win?.isOpen)}
                isActive={activeWindowId === app.id && !win?.isMinimized}
                isBouncing={bouncingAppId === app.id}
                onHover={() => setHoveredId(app.id)}
                onClick={() => handleAppClick(app.id)}
                onContextMenu={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  openContextMenu(e.clientX, Math.max(40, e.clientY - 150), 'dock', app.id)
                }}
              />
            )
          })}

          <div className="mx-1 mb-2.5 h-8 w-px bg-white/18 shrink-0" aria-hidden="true" />

          {/* Dock Stacks */}
          {(
            [
              { key: 'projects', label: 'Projects Stack', icon: FolderKanban, color: 'from-blue-400 to-indigo-600' },
              { key: 'documents', label: 'Documents Stack', icon: FileText, color: 'from-rose-400 to-red-600' },
              { key: 'notes', label: 'Notes Stack', icon: StickyNote, color: 'from-amber-400 to-orange-500' },
            ] as const
          ).map((st) => {
            const SIcon = st.icon
            return (
              <DockSlot
                key={st.key}
                id={`stack-${st.key}`}
                label={st.label}
                mouseX={mouseX}
                reducedMotion={reducedMotion || !dockMagnification}
                isHovered={hoveredId === `stack-${st.key}`}
                isOpen={openStack === st.key}
                isActive={openStack === st.key}
                isBouncing={false}
                onHover={() => setHoveredId(`stack-${st.key}`)}
                onClick={() => setOpenStack(openStack === st.key ? null : st.key)}
              >
                <div
                  style={{ width: dockSize, height: dockSize, borderRadius: Math.round(dockSize * 0.225) }}
                  className={cn(
                    'flex items-center justify-center bg-gradient-to-br text-white shadow-md ring-1 ring-white/25',
                    st.color,
                  )}
                >
                  <SIcon className="h-5 w-5" />
                </div>
              </DockSlot>
            )
          })}

          <div className="mx-1 mb-2.5 h-8 w-px bg-white/18 shrink-0" aria-hidden="true" />

          {systemApps.map((app) => {
            const win = windows[app.id]
            return (
              <DockAppButton
                key={app.id}
                appId={app.id}
                size={dockSize}
                label={app.name}
                mouseX={mouseX}
                reducedMotion={reducedMotion || !dockMagnification}
                isHovered={hoveredId === app.id}
                isOpen={Boolean(win?.isOpen)}
                isActive={activeWindowId === app.id && !win?.isMinimized}
                isBouncing={bouncingAppId === app.id}
                onHover={() => setHoveredId(app.id)}
                onClick={() => handleAppClick(app.id)}
                onContextMenu={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  openContextMenu(e.clientX, Math.max(40, e.clientY - 150), 'dock', app.id)
                }}
              />
            )
          })}
        </nav>
      </div>
    </>
  )
}

interface DockSlotProps {
  id: string
  label: string
  mouseX: number | null
  reducedMotion: boolean
  isHovered: boolean
  isOpen: boolean
  isActive: boolean
  isBouncing: boolean
  onHover: () => void
  onClick: () => void
  onContextMenu?: (e: React.MouseEvent) => void
  children: React.ReactNode
}

const DockSlot: React.FC<DockSlotProps> = ({
  label,
  mouseX,
  reducedMotion,
  isHovered,
  isOpen,
  isActive,
  isBouncing,
  onHover,
  onClick,
  onContextMenu,
  children,
}) => {
  const itemRef = useRef<HTMLButtonElement>(null)

  let scale = 1
  if (mouseX !== null && !reducedMotion && itemRef.current) {
    const rect = itemRef.current.getBoundingClientRect()
    const center = rect.left + rect.width / 2
    const distance = Math.abs(mouseX - center)
    const maxDist = 115
    if (distance < maxDist) {
      const ratio = 1 - distance / maxDist
      scale = 1 + 0.45 * Math.pow(ratio, 1.55)
    }
  }

  const liftY = scale > 1.03 ? -((scale - 1) * 42) : 0

  return (
    <div
      className={cn(
        'relative flex flex-col items-center shrink-0',
        isHovered ? 'z-30' : scale > 1.08 ? 'z-20' : 'z-10',
      )}
    >
      {isHovered && (
        <div className="mac-glass pointer-events-none absolute -top-14 z-40 whitespace-nowrap rounded-lg border border-white/18 px-2.5 py-1 text-[11px] font-medium text-white shadow-xl">
          {label}
        </div>
      )}
      <button
        ref={itemRef}
        type="button"
        onMouseEnter={onHover}
        onClick={onClick}
        onContextMenu={onContextMenu}
        style={{
          transformOrigin: 'center bottom',
          transform: `translate3d(0, ${liftY}px, 0) scale(${scale})`,
          transition:
            mouseX === null
              ? 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)'
              : 'transform 65ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={cn(
          'relative flex items-center justify-center rounded-xl p-0.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400',
          isActive && 'bg-white/12 ring-1 ring-white/20',
          isBouncing && !reducedMotion && 'animate-bounce',
        )}
        aria-label={`Open ${label}`}
      >
        {children}
      </button>
      <div
        className={cn(
          'mt-0.5 h-1 rounded-full transition-all',
          isOpen
            ? isActive
              ? 'w-2.5 bg-sky-300 opacity-100'
              : 'w-1 bg-white/85 opacity-100'
            : 'w-1 opacity-0',
        )}
        aria-hidden="true"
      />
    </div>
  )
}

interface DockAppButtonProps extends Omit<DockSlotProps, 'id' | 'children'> {
  appId: AppId
  size: number
}

const DockAppButton: React.FC<DockAppButtonProps> = ({ appId, size, ...props }) => (
  <DockSlot id={appId} {...props}>
    <AppIcon appId={appId} size={size} />
  </DockSlot>
)
