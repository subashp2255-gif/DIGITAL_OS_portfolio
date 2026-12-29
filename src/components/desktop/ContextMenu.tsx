import React, { useEffect, useRef } from 'react'
import { AnimatePresence } from 'framer-motion'
import {
  AppWindow,
  FolderPlus,
  Image,
  Info,
  LayoutGrid,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  Terminal,
  XCircle,
} from 'lucide-react'
import { useOSStore } from '../../store/useOSStore'
import { osDialog } from '../ui/DialogProvider'
import { DropdownMenu, type DropdownItem } from '../ui/DropdownMenu'

export const ContextMenu: React.FC = () => {
  const contextMenu = useOSStore((s) => s.contextMenu)
  const closeContextMenu = useOSStore((s) => s.closeContextMenu)
  const openApp = useOSStore((s) => s.openApp)
  const focusWindow = useOSStore((s) => s.focusWindow)
  const closeWindow = useOSStore((s) => s.closeWindow)
  const windows = useOSStore((s) => s.windows)
  const setExposeAppId = useOSStore((s) => s.setExposeAppId)
  const setSpotlightOpen = useOSStore((s) => s.setSpotlightOpen)
  const setLaunchpadOpen = useOSStore((s) => s.setLaunchpadOpen)
  const setSimpleView = useOSStore((s) => s.setSimpleView)
  const resetWindows = useOSStore((s) => s.resetWindows)
  const addVirtualFolder = useOSStore((s) => s.addVirtualFolder)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!contextMenu.isOpen) return
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        closeContextMenu()
      }
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeContextMenu()
    }
    window.addEventListener('mousedown', handleOutside)
    window.addEventListener('keydown', handleEsc)
    return () => {
      window.removeEventListener('mousedown', handleOutside)
      window.removeEventListener('keydown', handleEsc)
    }
  }, [contextMenu.isOpen, closeContextMenu])

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800
  const left = Math.min(contextMenu.x, vw - 240)
  const top = Math.min(contextMenu.y, vh - 300)

  const handleCreateFolder = async () => {
    const name = await osDialog.prompt({
      title: 'New Finder Folder',
      label: 'Folder Name',
      placeholder: 'e.g. Research Notes',
      confirmLabel: 'Create Folder',
      validate: (val) => (!val.trim() ? 'Please enter a folder name.' : null),
    })
    if (name) {
      addVirtualFolder(name)
      osDialog.toast({
        title: 'Folder Created',
        message: `"${name}" added to Finder.`,
        tone: 'success',
      })
      openApp('finder', { section: 'documents' })
    }
  }

  let items: DropdownItem[] = []

  if (contextMenu.target === 'dock' && contextMenu.iconId) {
    const appId = contextMenu.iconId
    const isOpen = Boolean(windows[appId]?.isOpen)
    items = [
      {
        label: isOpen ? 'Show Window' : 'Open Application',
        icon: AppWindow,
        action: () => (isOpen ? focusWindow(appId) : openApp(appId)),
      },
      {
        label: 'Show All Windows (Exposé)',
        icon: LayoutGrid,
        action: () => setExposeAppId(appId),
      },
      {
        label: 'Options',
        children: [
          { label: 'Show in Finder', action: () => openApp('finder', { section: 'applications' }) },
          { label: 'Open Spotlight', action: () => setSpotlightOpen(true) },
        ],
      },
      ...(isOpen
        ? [
            { divider: true },
            {
              label: 'Quit Application',
              icon: XCircle,
              destructive: true,
              action: () => closeWindow(appId),
            },
          ]
        : []),
    ]
  } else {
    items = [
      ...(contextMenu.target === 'icon' && contextMenu.iconId
        ? [
            {
              label: 'Open Application',
              icon: AppWindow,
              action: () => openApp(contextMenu.iconId!),
            },
            { divider: true },
          ]
        : []),
      { label: 'New Folder…', icon: FolderPlus, action: handleCreateFolder },
      { label: 'Change Wallpaper…', icon: Image, action: () => openApp('settings') },
      {
        label: 'Refresh Desktop',
        icon: RefreshCw,
        action: () => {
          resetWindows()
          osDialog.toast({ title: 'Desktop Refreshed', tone: 'info' })
        },
      },
      { divider: true },
      {
        label: 'Quick Open',
        icon: LayoutGrid,
        children: [
          { label: 'Finder', action: () => openApp('finder') },
          { label: 'Projects', action: () => openApp('projects') },
          { label: 'Spotlight', shortcut: '⌘K', action: () => setSpotlightOpen(true) },
          { label: 'Launchpad', action: () => setLaunchpadOpen(true) },
        ],
      },
      { label: 'Open Terminal', icon: Terminal, action: () => openApp('terminal') },
      { label: 'Open Settings', icon: Settings, action: () => openApp('settings') },
      { label: 'Spotlight Search', icon: Search, shortcut: '⌘K', action: () => setSpotlightOpen(true) },
      { divider: true },
      { label: 'Switch to Simple View', icon: Sparkles, action: () => setSimpleView(true) },
      { label: 'About SUBASH OS', icon: Info, action: () => openApp('about') },
    ]
  }

  return (
    <div ref={menuRef} className="fixed z-[9000]" style={{ left, top }}>
      <AnimatePresence>
        {contextMenu.isOpen && (
          <DropdownMenu items={items} onClose={closeContextMenu} />
        )}
      </AnimatePresence>
    </div>
  )
}
