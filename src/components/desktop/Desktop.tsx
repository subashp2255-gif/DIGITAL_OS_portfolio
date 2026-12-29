import React, { useEffect, useState } from 'react'
import { APPS } from '../../data/apps'
import { WALLPAPERS } from '../../data/wallpapers'
import { useOSStore } from '../../store/useOSStore'
import { osDialog } from '../ui/DialogProvider'
import { DesktopIcon } from './DesktopIcon'
import { DesktopWidgets } from './DesktopWidgets'

export const Desktop: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const wallpaperId = useOSStore((s) => s.wallpaperId)
  const activeSpaceId = useOSStore((s) => s.activeSpaceId)
  const spaceWallpapers = useOSStore((s) => s.spaceWallpapers)
  const dynamicWallpaper = useOSStore((s) => s.dynamicWallpaper)
  const ambientEffects = useOSStore((s) => s.ambientEffects)
  const reducedMotion = useOSStore((s) => s.reducedMotion)
  const brightness = useOSStore((s) => s.brightness)
  const selectedDesktopIcon = useOSStore((s) => s.selectedDesktopIcon)
  const setSelectedDesktopIcon = useOSStore((s) => s.setSelectedDesktopIcon)
  const openApp = useOSStore((s) => s.openApp)
  const openContextMenu = useOSStore((s) => s.openContextMenu)
  const closeContextMenu = useOSStore((s) => s.closeContextMenu)
  const closeAllOverlays = useOSStore((s) => s.closeAllOverlays)
  const spotlightOpen = useOSStore((s) => s.spotlightOpen)
  const setSpotlightOpen = useOSStore((s) => s.setSpotlightOpen)
  const launchpadOpen = useOSStore((s) => s.launchpadOpen)
  const setLaunchpadOpen = useOSStore((s) => s.setLaunchpadOpen)
  const missionControlOpen = useOSStore((s) => s.missionControlOpen)
  const setMissionControlOpen = useOSStore((s) => s.setMissionControlOpen)
  const activeWindowId = useOSStore((s) => s.activeWindowId)
  const closeWindow = useOSStore((s) => s.closeWindow)
  const minimizeWindow = useOSStore((s) => s.minimizeWindow)
  const spaces = useOSStore((s) => s.spaces)
  const switchSpace = useOSStore((s) => s.switchSpace)
  const cycleActiveWindow = useOSStore((s) => s.cycleActiveWindow)
  const addVirtualFolder = useOSStore((s) => s.addVirtualFolder)
  const setQuickLookItem = useOSStore((s) => s.setQuickLookItem)
  const quickLookItem = useOSStore((s) => s.quickLookItem)
  const stageManagerEnabled = useOSStore((s) => s.stageManagerEnabled)
  const setStageManagerEnabled = useOSStore((s) => s.setStageManagerEnabled)
  const setLocked = useOSStore((s) => s.setLocked)

  const [mousePos, setMousePos] = useState({ x: 50, y: 40 })

  const effectiveWallpaperId = spaceWallpapers[activeSpaceId] ?? wallpaperId
  const wallpaper = WALLPAPERS.find((w) => w.id === effectiveWallpaperId) ?? WALLPAPERS[0]
  const desktopApps = APPS.filter((a) => a.showOnDesktop)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const isTyping = Boolean(target && target.matches('input, textarea, [contenteditable="true"]'))
      const mod = e.metaKey || e.ctrlKey

      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSpotlightOpen(!spotlightOpen)
        return
      }
      if (mod && e.code === 'Space') {
        e.preventDefault()
        setLaunchpadOpen(!launchpadOpen)
        return
      }
      if ((e.ctrlKey && e.key === 'ArrowUp') || e.key === 'F3') {
        e.preventDefault()
        setMissionControlOpen(!missionControlOpen)
        return
      }
      if (mod && e.key.toLowerCase() === 'l') {
        e.preventDefault()
        setLocked(true)
        return
      }
      if (mod && e.key.toLowerCase() === 'm' && activeWindowId) {
        e.preventDefault()
        minimizeWindow(activeWindowId)
        return
      }
      if (mod && e.key === 'ArrowLeft') {
        e.preventDefault()
        const idx = spaces.findIndex((s) => s.id === activeSpaceId)
        if (idx > 0) switchSpace(spaces[idx - 1].id)
        return
      }
      if (mod && e.key === 'ArrowRight') {
        e.preventDefault()
        const idx = spaces.findIndex((s) => s.id === activeSpaceId)
        if (idx >= 0 && idx < spaces.length - 1) switchSpace(spaces[idx + 1].id)
        return
      }
      if (mod && e.key === ',') {
        e.preventDefault()
        openApp('settings')
        return
      }
      if (mod && e.shiftKey && e.key.toLowerCase() === 'm') {
        e.preventDefault()
        setStageManagerEnabled(!stageManagerEnabled)
        return
      }
      if (mod && e.shiftKey && e.key.toLowerCase() === 'n') {
        e.preventDefault()
        osDialog
          .prompt({
            title: 'New Finder Folder',
            label: 'Folder Name',
            placeholder: 'Untitled Folder',
            confirmLabel: 'Create',
          })
          .then((name) => {
            if (name) {
              addVirtualFolder(name)
              openApp('finder', { section: 'documents' })
            }
          })
        return
      }
      if (mod && e.code === 'Backquote') {
        e.preventDefault()
        cycleActiveWindow()
        return
      }
      if (mod && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1
        if (spaces[idx]) {
          e.preventDefault()
          switchSpace(spaces[idx].id)
        }
        return
      }
      if (
        e.code === 'Space' &&
        !mod &&
        !isTyping &&
        selectedDesktopIcon &&
        !quickLookItem &&
        !spotlightOpen &&
        !launchpadOpen
      ) {
        e.preventDefault()
        const app = APPS.find((a) => a.id === selectedDesktopIcon)
        if (app) {
          setQuickLookItem({
            id: app.id,
            title: app.name,
            kind: 'Document',
            subtitle: app.subtitle,
            appId: app.id,
          })
        }
        return
      }
      if (e.key === 'Escape') {
        closeAllOverlays()
        return
      }
      if (e.altKey && e.key.toLowerCase() === 'w' && activeWindowId) {
        e.preventDefault()
        closeWindow(activeWindowId)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    spotlightOpen,
    launchpadOpen,
    missionControlOpen,
    activeWindowId,
    activeSpaceId,
    selectedDesktopIcon,
    quickLookItem,
    stageManagerEnabled,
    spaces,
    setSpotlightOpen,
    setLaunchpadOpen,
    setMissionControlOpen,
    openApp,
    switchSpace,
    cycleActiveWindow,
    addVirtualFolder,
    setQuickLookItem,
    setStageManagerEnabled,
    setLocked,
    minimizeWindow,
    closeAllOverlays,
    closeWindow,
  ])

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ambientEffects || reducedMotion) return
    const x = Math.round((e.clientX / window.innerWidth) * 100)
    const y = Math.round((e.clientY / window.innerHeight) * 100)
    setMousePos({ x, y })
  }

  const timeBrightness =
    dynamicWallpaper && new Date().getHours() >= 19 ? 0.85 : 1

  return (
    <main
      style={{
        background: wallpaper.background,
        filter: `brightness(${Math.max(0.55, (brightness / 100) * timeBrightness)})`,
      }}
      onMouseMove={handleMouseMove}
      onClick={() => {
        setSelectedDesktopIcon(null)
        closeContextMenu()
      }}
      onContextMenu={(e) => {
        e.preventDefault()
        openContextMenu(e.clientX, e.clientY, 'desktop')
      }}
      className="relative h-screen w-screen overflow-hidden pt-7 pb-22 select-none transition-[filter] duration-200"
      aria-label="SUBASH OS Desktop"
    >
      {/* Abstract Flowing macOS-Inspired Organic Curves */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-70"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="waveGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={wallpaper.accent} stopOpacity="0.46" />
            <stop offset="50%" stopColor="#9333ea" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.08" />
          </linearGradient>
          <linearGradient id="waveGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f472b6" stopOpacity="0.34" />
            <stop offset="55%" stopColor="#6366f1" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0.04" />
          </linearGradient>
          <linearGradient id="waveGrad3" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#a855f7" stopOpacity="0.06" />
          </linearGradient>
        </defs>
        <path
          d="M0,180 C290,90 540,380 900,260 C1180,170 1320,90 1440,150 L1440,900 L0,900 Z"
          fill="url(#waveGrad1)"
        />
        <path
          d="M0,480 C300,360 640,620 990,460 C1230,350 1360,420 1440,370 L1440,900 L0,900 Z"
          fill="url(#waveGrad2)"
        />
        <path
          d="M0,690 C340,590 700,760 1080,640 C1260,585 1370,610 1440,580 L1440,900 L0,900 Z"
          fill="url(#waveGrad3)"
        />
      </svg>

      {/* Subtle Mouse-Responsive Lighting */}
      {ambientEffects && !reducedMotion && (
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            background: `radial-gradient(520px circle at ${mousePos.x}% ${mousePos.y}%, rgba(96, 165, 250, 0.12), transparent 65%)`,
          }}
          aria-hidden="true"
        />
      )}

      {/* Subtle Vignette */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_58%,rgba(2,4,12,0.48)_100%)]"
        aria-hidden="true"
      />

      {/* Desktop Widgets (Left / Centre) */}
      <DesktopWidgets />

      {/* Right-aligned Desktop Icons */}
      <div className="relative z-10 flex h-full flex-col flex-wrap content-end items-end gap-1.5 p-3.5 pointer-events-none">
        <div className="pointer-events-auto flex flex-col flex-wrap-reverse max-h-full gap-1.5">
          {desktopApps.map((app) => (
            <DesktopIcon
              key={app.id}
              appId={app.id}
              label={app.desktopLabel ?? app.name}
              isSelected={selectedDesktopIcon === app.id}
              onSelect={() => setSelectedDesktopIcon(app.id)}
              onOpen={() => openApp(app.id)}
              onContextMenu={(e) => openContextMenu(e.clientX, e.clientY, 'icon', app.id)}
            />
          ))}
        </div>
      </div>

      {/* Windows & Overlays */}
      {children}
    </main>
  )
}
