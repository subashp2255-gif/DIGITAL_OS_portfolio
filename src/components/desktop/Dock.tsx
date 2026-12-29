import React, { useRef, useState } from 'react'
import { APPS } from '../../data/apps'
import { useOSStore } from '../../store/useOSStore'
import type { AppId } from '../../types/os'
import { cn } from '../../utils/cn'
import { AppIcon, LaunchpadIcon } from '../icons/AppIcon'

export const Dock: React.FC = () => {
  const windows = useOSStore((s) => s.windows)
  const activeWindowId = useOSStore((s) => s.activeWindowId)
  const openApp = useOSStore((s) => s.openApp)
  const focusWindow = useOSStore((s) => s.focusWindow)
  const openContextMenu = useOSStore((s) => s.openContextMenu)
  const bouncingAppId = useOSStore((s) => s.bouncingAppId)
  const setLaunchpadOpen = useOSStore((s) => s.setLaunchpadOpen)
  const reducedMotion = useOSStore((s) => s.reducedMotion)
  const dockMagnification = useOSStore((s) => s.dockMagnification)

  const [mouseX, setMouseX] = useState<number | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const dockRef = useRef<HTMLDivElement>(null)

  const mainApps = APPS.filter((a) => a.pinnedInDock && a.category !== 'System')
  const systemApps = APPS.filter((a) => a.pinnedInDock && a.category === 'System')

  const handleAppClick = (appId: AppId) => {
    const win = windows[appId]
    if (win && win.isOpen) {
      focusWindow(appId)
    } else {
      openApp(appId)
    }
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-[7500] flex justify-center px-3">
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
        className="mac-dock pointer-events-auto relative flex items-end gap-1.5 rounded-[22px] px-3 py-1.5"
      >
        {/* Subtle bottom shelf reflection */}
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
          <LaunchpadIcon size={44} />
        </DockSlot>

        <div className="mx-1 mb-2.5 h-8 w-px bg-white/18" aria-hidden="true" />

        {mainApps.map((app) => {
          const win = windows[app.id]
          return (
            <DockAppButton
              key={app.id}
              appId={app.id}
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
                openContextMenu(e.clientX, Math.max(40, e.clientY - 130), 'dock', app.id)
              }}
            />
          )
        })}

        <div className="mx-1 mb-2.5 h-8 w-px bg-white/18" aria-hidden="true" />

        {systemApps.map((app) => {
          const win = windows[app.id]
          return (
            <DockAppButton
              key={app.id}
              appId={app.id}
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
                openContextMenu(e.clientX, Math.max(40, e.clientY - 130), 'dock', app.id)
              }}
            />
          )
        })}
      </nav>
    </div>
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
    const maxDist = 120
    if (distance < maxDist) {
      const ratio = 1 - distance / maxDist
      scale = 1 + 0.44 * Math.pow(ratio, 1.55)
    }
  }

  return (
    <div className="relative flex flex-col items-center">
      {isHovered && (
        <div className="mac-glass pointer-events-none absolute -top-10 whitespace-nowrap rounded-lg border border-white/18 px-2.5 py-1 text-[11px] font-medium text-white shadow-xl">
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
          transform: `scale(${scale}) translateY(${scale > 1.04 ? -(scale - 1) * 19 : 0}px)`,
          transition: mouseX === null ? 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)' : 'transform 55ms linear',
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
}

const DockAppButton: React.FC<DockAppButtonProps> = ({ appId, ...props }) => (
  <DockSlot id={appId} {...props}>
    <AppIcon appId={appId} size={44} />
  </DockSlot>
)
