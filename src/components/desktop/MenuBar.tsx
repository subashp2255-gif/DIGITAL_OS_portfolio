import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AppWindow,
  BatteryCharging,
  Bell,
  Bluetooth,
  Check,
  Compass,
  FileText,
  FolderKanban,
  HelpCircle,
  Info,
  LayoutGrid,
  Lock,
  Minimize2,
  Moon,
  RotateCcw,
  Search,
  Settings,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Terminal,
  Volume2,
  Wifi,
} from 'lucide-react'
import { APP_MAP } from '../../data/apps'
import { WALLPAPERS } from '../../data/wallpapers'
import { useOSStore } from '../../store/useOSStore'
import type { AppId } from '../../types/os'
import { cn } from '../../utils/cn'
import { POPOVER_TRANSITION, REDUCED_TRANSITION } from '../../utils/motionPresets'
import { osDialog } from '../ui/DialogProvider'
import { DropdownMenu, type DropdownItem } from '../ui/DropdownMenu'

type MenuKey = 'os' | 'file' | 'edit' | 'view' | 'go' | 'window' | 'help' | null
type StatusPopoverKey = 'wifi' | 'battery' | null

export const MenuBar: React.FC = () => {
  const activeWindowId = useOSStore((s) => s.activeWindowId)
  const windows = useOSStore((s) => s.windows)
  const openApp = useOSStore((s) => s.openApp)
  const closeWindow = useOSStore((s) => s.closeWindow)
  const minimizeWindow = useOSStore((s) => s.minimizeWindow)
  const toggleMaximizeWindow = useOSStore((s) => s.toggleMaximizeWindow)
  const snapWindow = useOSStore((s) => s.snapWindow)
  const resetWindows = useOSStore((s) => s.resetWindows)
  const setSpotlightOpen = useOSStore((s) => s.setSpotlightOpen)
  const setLaunchpadOpen = useOSStore((s) => s.setLaunchpadOpen)
  const setMissionControlOpen = useOSStore((s) => s.setMissionControlOpen)
  const setNotificationCenterOpen = useOSStore((s) => s.setNotificationCenterOpen)
  const notificationCenterOpen = useOSStore((s) => s.notificationCenterOpen)
  const controlCenterOpen = useOSStore((s) => s.controlCenterOpen)
  const setControlCenterOpen = useOSStore((s) => s.setControlCenterOpen)
  const setSimpleView = useOSStore((s) => s.setSimpleView)
  const replayBoot = useOSStore((s) => s.replayBoot)
  const stageManagerEnabled = useOSStore((s) => s.stageManagerEnabled)
  const setStageManagerEnabled = useOSStore((s) => s.setStageManagerEnabled)
  const setShortcutsOpen = useOSStore((s) => s.setShortcutsOpen)
  const setLocked = useOSStore((s) => s.setLocked)
  const setExposeAppId = useOSStore((s) => s.setExposeAppId)
  const wallpaperId = useOSStore((s) => s.wallpaperId)
  const setWallpaperId = useOSStore((s) => s.setWallpaperId)
  const notifications = useOSStore((s) => s.notifications)
  const reducedMotion = useOSStore((s) => s.reducedMotion)

  const wifiEnabled = useOSStore((s) => s.wifiEnabled)
  const setWifiEnabled = useOSStore((s) => s.setWifiEnabled)
  const bluetoothEnabled = useOSStore((s) => s.bluetoothEnabled)
  const setBluetoothEnabled = useOSStore((s) => s.setBluetoothEnabled)
  const focusMode = useOSStore((s) => s.focusMode)
  const setFocusMode = useOSStore((s) => s.setFocusMode)
  const appearanceMode = useOSStore((s) => s.appearanceMode)
  const setAppearanceMode = useOSStore((s) => s.setAppearanceMode)
  const brightness = useOSStore((s) => s.brightness)
  const setBrightness = useOSStore((s) => s.setBrightness)
  const volume = useOSStore((s) => s.volume)
  const setVolume = useOSStore((s) => s.setVolume)

  const [openMenu, setOpenMenu] = useState<MenuKey>(null)
  const [statusPopover, setStatusPopover] = useState<StatusPopoverKey>(null)
  const [now, setNow] = useState(() => new Date())
  const [sharedCopied, setSharedCopied] = useState(false)
  const barRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null)
        setStatusPopover(null)
        if (controlCenterOpen) setControlCenterOpen(false)
      }
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null)
        setStatusPopover(null)
      }
    }
    window.addEventListener('mousedown', handleOutside)
    window.addEventListener('keydown', handleEsc)
    return () => {
      window.removeEventListener('mousedown', handleOutside)
      window.removeEventListener('keydown', handleEsc)
    }
  }, [controlCenterOpen, setControlCenterOpen])

  const activeAppName =
    activeWindowId && windows[activeWindowId]
      ? APP_MAP[windows[activeWindowId].appId]?.name ?? 'Finder'
      : 'Finder'

  const formattedDate = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
  const formattedTime = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })

  const handleSharePortfolio = () => {
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {})
      setSharedCopied(true)
      osDialog.toast({
        title: 'Portfolio Link Copied',
        message: 'Ready to share via AirDrop-style link.',
        tone: 'success',
      })
      setTimeout(() => setSharedCopied(false), 1800)
    }
  }

  const menus: Record<Exclude<MenuKey, null>, DropdownItem[]> = {
    os: [
      { label: 'About SUBASH OS', icon: Info, action: () => openApp('about') },
      { divider: true },
      { label: 'System Settings…', icon: Settings, action: () => openApp('settings') },
      { label: 'Mission Control', icon: LayoutGrid, shortcut: '⌃↑', action: () => setMissionControlOpen(true) },
      { label: 'Launchpad', icon: Compass, shortcut: '⌃Space', action: () => setLaunchpadOpen(true) },
      { label: 'Spotlight Search', icon: Search, shortcut: '⌘K', action: () => setSpotlightOpen(true) },
      { divider: true },
      { label: 'Switch to Simple View', icon: Sparkles, action: () => setSimpleView(true) },
      { label: 'Lock Screen', icon: Lock, shortcut: '⌘L', action: () => setLocked(true) },
      { label: 'Replay Startup…', icon: RotateCcw, action: () => replayBoot() },
    ],
    file: [
      { label: 'New Finder Window', icon: AppWindow, action: () => openApp('finder') },
      { label: 'Open Projects', icon: FolderKanban, action: () => openApp('projects') },
      { label: 'Open Resume.pdf', icon: FileText, action: () => openApp('resume') },
      { divider: true },
      {
        label: 'Close Active Window',
        shortcut: '⌥W',
        disabled: !activeWindowId,
        action: () => activeWindowId && closeWindow(activeWindowId),
      },
    ],
    edit: [
      { label: 'Search Portfolio…', icon: Search, shortcut: '⌘K', action: () => setSpotlightOpen(true) },
      { label: 'Open Terminal CLI', icon: Terminal, action: () => openApp('terminal') },
    ],
    view: [
      { label: 'Mission Control', icon: LayoutGrid, shortcut: 'F3', action: () => setMissionControlOpen(true) },
      {
        label: stageManagerEnabled ? 'Hide Stage Manager' : 'Show Stage Manager',
        action: () => setStageManagerEnabled(!stageManagerEnabled),
      },
      { label: 'Show Launchpad', icon: Compass, shortcut: '⌃Space', action: () => setLaunchpadOpen(true) },
      { label: 'Open Notification Centre', icon: Bell, action: () => setNotificationCenterOpen(true) },
      { divider: true },
      { label: 'Switch to Simple View', icon: Sparkles, action: () => setSimpleView(true) },
    ],
    go: (
      ['finder', 'projects', 'architecture', 'skills', 'resume', 'jarvis', 'terminal', 'activity', 'notes', 'safari', 'mail', 'calendar'] as AppId[]
    ).map((id) => ({
      label: APP_MAP[id].name,
      action: () => openApp(id),
    })),
    window: [
      { label: 'Mission Control', icon: LayoutGrid, shortcut: '⌃↑', action: () => setMissionControlOpen(true) },
      {
        label: 'App Exposé',
        disabled: !activeWindowId,
        action: () => activeWindowId && setExposeAppId(windows[activeWindowId].appId),
      },
      {
        label: 'Minimize',
        icon: Minimize2,
        disabled: !activeWindowId,
        action: () => activeWindowId && minimizeWindow(activeWindowId),
      },
      {
        label: 'Zoom / Maximize',
        disabled: !activeWindowId,
        action: () => activeWindowId && toggleMaximizeWindow(activeWindowId),
      },
      {
        label: 'Snap Window',
        disabled: !activeWindowId,
        children: [
          { label: 'Left Half', action: () => activeWindowId && snapWindow(activeWindowId, 'left') },
          { label: 'Right Half', action: () => activeWindowId && snapWindow(activeWindowId, 'right') },
          { label: 'Maximize', action: () => activeWindowId && snapWindow(activeWindowId, 'top') },
        ],
      },
      { divider: true },
      { label: 'Reset All Windows', icon: RotateCcw, action: () => resetWindows() },
    ],
    help: [
      { label: 'Keyboard Shortcuts', icon: HelpCircle, action: () => setShortcutsOpen(true) },
      { label: 'About Subash P', icon: Info, action: () => openApp('about') },
      { label: 'Ask JARVIS Assistant', icon: HelpCircle, action: () => openApp('jarvis') },
      { label: 'Terminal Commands (help)', icon: Terminal, action: () => openApp('terminal') },
    ],
  }

  const leftMenuLabels: Array<{ key: Exclude<MenuKey, null>; label: string }> = [
    { key: 'file', label: 'File' },
    { key: 'edit', label: 'Edit' },
    { key: 'view', label: 'View' },
    { key: 'go', label: 'Go' },
    { key: 'window', label: 'Window' },
    { key: 'help', label: 'Help' },
  ]

  return (
    <header
      ref={barRef}
      className="mac-menubar fixed inset-x-0 top-0 z-[8000] flex h-7 items-center justify-between px-3 text-[12.5px] select-none"
      role="menubar"
      aria-label="Desktop Menu Bar"
    >
      {/* Left Application Menus */}
      <div className="flex items-center gap-0.5">
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setStatusPopover(null)
              setOpenMenu(openMenu === 'os' ? null : 'os')
            }}
            className={cn(
              'flex h-5.5 items-center justify-center rounded px-2 transition hover:bg-white/15 focus:outline-none',
              openMenu === 'os' && 'bg-white/20',
            )}
            aria-label="SUBASH OS Menu"
            aria-expanded={openMenu === 'os'}
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
              <path
                d="M16.5 7.5C16.5 5.4 14.5 4 12 4C9.5 4 7.5 5.5 7.5 7.8C7.5 10.2 9.5 11.2 12.2 12C15 12.8 17 13.9 17 16.7C17 19.3 14.8 21 11.9 21C9 21 7 19.3 7 17"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </button>
          <AnimatePresence>
            {openMenu === 'os' && (
              <DropdownMenu
                items={menus.os}
                onClose={() => setOpenMenu(null)}
                className="absolute left-0 top-6.5 z-[8500]"
              />
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={() => openApp(activeWindowId ? windows[activeWindowId].appId : 'finder')}
          className="rounded px-2 py-0.5 font-semibold tracking-tight hover:bg-black/10 dark:hover:bg-white/15 focus:outline-none"
        >
          {activeAppName}
        </button>

        {leftMenuLabels.map((item) => (
          <div key={item.key} className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => {
                setStatusPopover(null)
                setOpenMenu(openMenu === item.key ? null : item.key)
              }}
              onMouseEnter={() => {
                if (openMenu && openMenu !== item.key) setOpenMenu(item.key)
              }}
              className={cn(
                'rounded px-2 py-0.5 opacity-90 transition hover:bg-black/10 focus:outline-none',
                openMenu === item.key && 'bg-black/15 opacity-100',
              )}
              aria-expanded={openMenu === item.key}
            >
              {item.label}
            </button>
            <AnimatePresence>
              {openMenu === item.key && (
                <DropdownMenu
                  items={menus[item.key]}
                  onClose={() => setOpenMenu(null)}
                  className="absolute left-0 top-6.5 z-[8500]"
                />
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      {/* Right Status & Controls */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setSimpleView(true)}
          className={cn(
            'hidden md:flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 transition active:scale-[0.97] focus:outline-none',
            appearanceMode === 'light'
              ? 'bg-black/8 text-slate-800 ring-black/10 hover:bg-black/14'
              : 'bg-white/12 text-sky-200 ring-white/10 hover:bg-white/22 hover:text-white',
          )}
          title="Switch to conventional recruiter-friendly Simple View"
        >
          <Sparkles className="h-3 w-3" />
          Simple View
        </button>

        <button
          type="button"
          onClick={() => setMissionControlOpen(true)}
          className="hidden lg:flex h-5.5 w-6 items-center justify-center rounded transition hover:bg-white/15 focus:outline-none"
          title="Mission Control (Ctrl + ↑)"
          aria-label="Open Mission Control"
        >
          <LayoutGrid className="h-3.5 w-3.5" />
        </button>

        {/* Wi-Fi Status Popover */}
        <div className="relative hidden sm:block">
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null)
              setControlCenterOpen(false)
              setStatusPopover(statusPopover === 'wifi' ? null : 'wifi')
            }}
            className={cn(
              'flex h-5.5 w-6 items-center justify-center rounded transition hover:bg-white/15 focus:outline-none',
              statusPopover === 'wifi' && 'bg-white/20',
            )}
            aria-label="Wi-Fi Status"
          >
            <Wifi className={cn('h-3.5 w-3.5', !wifiEnabled && 'opacity-35')} />
          </button>

          <AnimatePresence>
            {statusPopover === 'wifi' && (
              <motion.div
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -4 }}
                transition={reducedMotion ? REDUCED_TRANSITION : POPOVER_TRANSITION}
                className="mac-glass absolute right-0 top-7 z-[8500] w-60 rounded-2xl border border-white/16 p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">Wi-Fi (Simulated)</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={wifiEnabled}
                    onClick={() => setWifiEnabled(!wifiEnabled)}
                    className={cn(
                      'h-5 w-9 rounded-full p-0.5 transition',
                      wifiEnabled ? 'bg-blue-600' : 'bg-white/15',
                    )}
                  >
                    <div
                      className={cn(
                        'h-4 w-4 rounded-full bg-white transition-transform',
                        wifiEnabled ? 'translate-x-4' : 'translate-x-0',
                      )}
                    />
                  </button>
                </div>
                <div className="mt-2.5 rounded-xl bg-white/6 px-2.5 py-2 text-[11px] text-slate-300">
                  {wifiEnabled ? 'Connected to SUBASH-5G' : 'Wi-Fi is turned off'}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Battery Status Popover */}
        <div className="relative hidden sm:block">
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null)
              setControlCenterOpen(false)
              setStatusPopover(statusPopover === 'battery' ? null : 'battery')
            }}
            className={cn(
              'flex h-5.5 items-center gap-1 rounded px-1.5 text-[11px] transition hover:bg-white/15 focus:outline-none',
              statusPopover === 'battery' && 'bg-white/20',
            )}
            aria-label="Battery Status"
          >
            <span>100%</span>
            <BatteryCharging className="h-3.5 w-3.5" />
          </button>

          <AnimatePresence>
            {statusPopover === 'battery' && (
              <motion.div
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -4 }}
                transition={reducedMotion ? REDUCED_TRANSITION : POPOVER_TRANSITION}
                className="mac-glass absolute right-0 top-7 z-[8500] w-56 rounded-2xl border border-white/16 p-3"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-white">
                  <span>Battery (Simulated)</span>
                  <span className="text-emerald-300">100%</span>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-300">Power Source: Web Runtime</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={() => setSpotlightOpen(true)}
          className="flex h-5.5 w-6 items-center justify-center rounded transition hover:bg-white/15 focus:outline-none"
          title="Spotlight Search (Cmd/Ctrl + K)"
          aria-label="Open Spotlight Search"
        >
          <Search className="h-3.5 w-3.5" />
        </button>

        {/* Premium Control Centre */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null)
              setStatusPopover(null)
              setControlCenterOpen(!controlCenterOpen)
            }}
            className={cn(
              'flex h-5.5 w-6 items-center justify-center rounded transition hover:bg-white/15 focus:outline-none',
              controlCenterOpen && 'bg-white/20',
            )}
            title="Control Centre"
            aria-label="Toggle Control Centre"
            aria-expanded={controlCenterOpen}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>

          <AnimatePresence>
            {controlCenterOpen && (
              <motion.div
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -6 }}
                transition={reducedMotion ? REDUCED_TRANSITION : POPOVER_TRANSITION}
                className="mac-glass fixed right-3 top-8.5 z-[8500] w-80 rounded-2xl border border-white/18 p-3.5 shadow-[0_24px_60px_rgba(0,0,0,0.6)]"
              >
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">Control Centre</span>
                  <span className="text-[10px] text-slate-400">Simulated Controls</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2 rounded-xl border border-white/10 bg-white/5 p-2.5">
                    <button
                      type="button"
                      onClick={() => setWifiEnabled(!wifiEnabled)}
                      className="flex w-full items-center gap-2 text-left"
                    >
                      <span
                        className={cn(
                          'flex h-7 w-7 items-center justify-center rounded-full transition',
                          wifiEnabled ? 'bg-blue-500 text-white' : 'bg-white/10 text-slate-400',
                        )}
                      >
                        <Wifi className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <div className="text-[11.5px] font-medium text-white">Wi-Fi</div>
                        <div className="text-[10px] text-slate-400">{wifiEnabled ? 'SUBASH-5G' : 'Off'}</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setBluetoothEnabled(!bluetoothEnabled)}
                      className="flex w-full items-center gap-2 text-left"
                    >
                      <span
                        className={cn(
                          'flex h-7 w-7 items-center justify-center rounded-full transition',
                          bluetoothEnabled ? 'bg-blue-500 text-white' : 'bg-white/10 text-slate-400',
                        )}
                      >
                        <Bluetooth className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <div className="text-[11.5px] font-medium text-white">Bluetooth</div>
                        <div className="text-[10px] text-slate-400">{bluetoothEnabled ? 'On' : 'Off'}</div>
                      </div>
                    </button>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => setFocusMode(!focusMode)}
                      className={cn(
                        'flex flex-1 items-center gap-2 rounded-xl border p-2.5 text-left transition',
                        focusMode
                          ? 'border-violet-400/40 bg-violet-500/25 text-white'
                          : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10',
                      )}
                    >
                      <Moon className="h-4 w-4 text-violet-300" />
                      <div>
                        <div className="text-[11.5px] font-medium">Focus Mode</div>
                        <div className="text-[10px] opacity-75">{focusMode ? 'Active' : 'Off'}</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setAppearanceMode(
                          appearanceMode === 'light'
                            ? 'dark'
                            : appearanceMode === 'dark'
                              ? 'auto'
                              : 'light',
                        )
                      }
                      className="flex flex-1 items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-2.5 text-left text-slate-200 transition hover:bg-white/10"
                    >
                      <Sun className="h-4 w-4 text-sky-300" />
                      <div>
                        <div className="text-[11.5px] font-medium">Appearance</div>
                        <div className="text-[10px] capitalize text-slate-400">
                          {appearanceMode === 'light'
                            ? 'Light Glass'
                            : appearanceMode === 'dark'
                              ? 'Dark Glass'
                              : 'Auto'}
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="mt-2.5 space-y-2.5 rounded-xl border border-white/10 bg-white/5 p-2.5">
                  <div>
                    <div className="mb-1 flex items-center justify-between text-[11px] text-slate-300">
                      <span className="flex items-center gap-1.5">
                        <Sun className="h-3 w-3" /> Display
                      </span>
                      <span>{brightness}%</span>
                    </div>
                    <input
                      type="range"
                      min={60}
                      max={110}
                      value={brightness}
                      onChange={(e) => setBrightness(Number(e.target.value))}
                      className="h-1.5 w-full cursor-pointer accent-blue-500"
                      aria-label="Display Brightness Simulation"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex items-center justify-between text-[11px] text-slate-300">
                      <span className="flex items-center gap-1.5">
                        <Volume2 className="h-3 w-3" /> Sound
                      </span>
                      <span>{volume}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={volume}
                      onChange={(e) => setVolume(Number(e.target.value))}
                      className="h-1.5 w-full cursor-pointer accent-blue-500"
                      aria-label="Volume Simulation"
                    />
                  </div>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleSharePortfolio}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/6 py-2 text-[11.5px] font-medium text-white transition hover:bg-white/14 active:scale-[0.98]"
                  >
                    {sharedCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        Copied Link
                      </>
                    ) : (
                      <>
                        <Share2 className="h-3.5 w-3.5 text-sky-300" />
                        Share Portfolio
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setControlCenterOpen(false)
                      setMissionControlOpen(true)
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/6 py-2 text-[11.5px] font-medium text-white transition hover:bg-white/14 active:scale-[0.98]"
                  >
                    <LayoutGrid className="h-3.5 w-3.5 text-indigo-300" />
                    Mission Control
                  </button>
                </div>

                <div className="mt-2.5 rounded-xl border border-white/10 bg-white/5 p-2.5">
                  <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-slate-300">
                    <span>Wallpaper</span>
                    <button
                      type="button"
                      onClick={() => {
                        setControlCenterOpen(false)
                        openApp('settings')
                      }}
                      className="text-sky-400 hover:underline"
                    >
                      All Settings
                    </button>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {WALLPAPERS.map((wp) => (
                      <button
                        key={wp.id}
                        type="button"
                        onClick={() => setWallpaperId(wp.id)}
                        title={wp.name}
                        style={{ background: wp.background }}
                        className={cn(
                          'h-7 rounded-lg ring-1 transition',
                          wallpaperId === wp.id ? 'ring-2 ring-white scale-105' : 'ring-white/20 opacity-80 hover:opacity-100',
                        )}
                        aria-label={`Select ${wp.name} wallpaper`}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={() => setNotificationCenterOpen(!notificationCenterOpen)}
          className={cn(
            'relative flex items-center gap-1.5 rounded px-2 py-0.5 text-[12px] font-medium transition hover:bg-white/15 focus:outline-none',
            notificationCenterOpen && 'bg-white/20',
          )}
          aria-label="Toggle Notification Centre"
        >
          <span>{formattedDate}</span>
          <span>{formattedTime}</span>
          <span className="relative flex items-center">
            <Bell className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
            {notifications.filter((n) => !n.read).length > 0 && (
              <span className="ml-0.5 rounded-full bg-blue-600 px-1 text-[9px] font-bold leading-tight text-white">
                {notifications.filter((n) => !n.read).length}
              </span>
            )}
          </span>
        </button>
      </div>
    </header>
  )
}
