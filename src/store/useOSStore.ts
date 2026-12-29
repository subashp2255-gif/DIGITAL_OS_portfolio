import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { APP_MAP } from '../data/apps'
import type {
  AppId,
  ContextMenuState,
  JournalNote,
  NotificationItem,
  QuickLookItem,
  SnapZone,
  StageGroup,
  VirtualDesktop,
  WidgetId,
  WindowPosition,
  WindowSize,
  WindowState,
} from '../types/os'
import { playOSSound } from '../utils/sound'

const MENUBAR_HEIGHT = 28
const DOCK_CLEARANCE = 88

export const DEFAULT_SPACES: VirtualDesktop[] = [
  { id: 'space-1', name: 'Work Space', accent: '#3b82f6' },
  { id: 'space-2', name: 'Projects Space', accent: '#8b5cf6' },
  { id: 'space-3', name: 'AI Lab', accent: '#a855f7' },
  { id: 'space-4', name: 'Personal Space', accent: '#ec4899' },
]

export const DEFAULT_STAGE_GROUPS: StageGroup[] = [
  { id: 'grp-dev', name: 'Developer Workspace', appIds: ['finder', 'terminal', 'activity'] },
  { id: 'grp-ai', name: 'AI Laboratory', appIds: ['jarvis', 'architecture', 'skills'] },
  { id: 'grp-proj', name: 'Project Studio', appIds: ['projects', 'architecture', 'safari'] },
  { id: 'grp-personal', name: 'Personal Workspace', appIds: ['notes', 'calendar', 'about'] },
]

const INITIAL_JOURNAL_NOTES: JournalNote[] = [
  {
    id: 'note-jarvis',
    title: 'Sample: JARVIS Multi-Modal Pipeline',
    category: 'Project Development',
    projectId: 'jarvis',
    tags: ['Python', 'Pipecat', 'Sample'],
    pinned: true,
    createdAt: 'Sample Note',
    updatedAt: 'Verified',
    content:
      '# JARVIS Pipeline\n\nJARVIS supports **Voice Mode**, **Text Mode**, and **Text-to-Voice Mode** using Python and Pipecat.\n\n- [x] Speech recognition & text-to-speech\n- [x] Tool execution & memory\n- [x] Desktop automation',
  },
  {
    id: 'note-silvers',
    title: 'Sample: Sri Bhagavathi Silvers Stack',
    category: 'Full-Stack Development',
    projectId: 'sri-bhagavathi-silvers',
    tags: ['Next.js', 'TypeScript', 'FastAPI', 'Sample'],
    pinned: false,
    createdAt: 'Sample Note',
    updatedAt: 'Verified',
    content:
      '# Sri Bhagavathi Silvers\n\nBuilt with **Next.js**, **TypeScript**, **Tailwind CSS**, and **Motion** on the frontend, connected to a **FastAPI** backend with database-backed functionality.',
  },
  {
    id: 'note-retinoscan',
    title: 'Sample: RETINOSCAN Prototype Scope',
    category: 'AI & Machine Learning',
    projectId: 'retinoscan',
    tags: ['Python', 'Prototype', 'Sample'],
    pinned: false,
    createdAt: 'Sample Note',
    updatedAt: 'Verified',
    content:
      '# RETINOSCAN\n\nDiabetic retinopathy screening project prototype.\n\n> Prototype/demo only — not clinically validated and not intended for medical diagnosis.',
  },
  {
    id: 'note-bit',
    title: 'Sample: B.Tech AI & Data Science @ BIT',
    category: 'Learning Reflections',
    tags: ['Education', 'BIT', 'Sample'],
    pinned: true,
    createdAt: 'Sample Note',
    updatedAt: 'Verified',
    content:
      '# Academic Journey\n\nPursuing **B.Tech Artificial Intelligence and Data Science** at Bannari Amman Institute of Technology (Expected graduation: 2029).',
  },
]

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n-welcome',
    title: 'Welcome to SUBASH OS 3.0',
    message: 'Explore Mission Control (F3), Stage Manager, Quick Look (Space), and Architecture Lab.',
    time: 'Just now',
    category: 'System',
    read: false,
    appId: 'finder',
  },
  {
    id: 'n-jarvis',
    title: 'Explore JARVIS AI Assistant',
    message: 'Inspect Voice Mode, Text Mode, and Pipecat pipeline architecture.',
    time: 'Featured',
    category: 'Project Updates',
    read: false,
    appId: 'jarvis',
  },
  {
    id: 'n-projects',
    title: 'Discover 7 Engineering Projects',
    message: 'Browse JARVIS, ResolveLoop, RETINOSCAN, Sri Bhagavathi Silvers & more.',
    time: 'Portfolio',
    category: 'Portfolio',
    read: false,
    appId: 'projects',
  },
  {
    id: 'n-activity',
    title: 'View Developer Activity Monitor',
    message: 'Inspect live public GitHub repositories and language distribution.',
    time: 'Live API',
    category: 'Milestones',
    read: false,
    appId: 'activity',
  },
  {
    id: 'n-arch',
    title: 'Explore the Architecture Lab',
    message: 'Interactive system diagrams with data-flow inspection.',
    time: 'Workstation',
    category: 'Project Updates',
    read: true,
    appId: 'architecture',
  },
]

interface OSStore {
  // Window state
  windows: Record<string, WindowState>
  activeWindowId: string | null
  topZIndex: number
  bouncingAppId: AppId | null

  // Multiple Virtual Desktops
  spaces: VirtualDesktop[]
  activeSpaceId: string

  // Stage Manager
  stageManagerEnabled: boolean
  stageGroups: StageGroup[]
  activeStageGroupId: string

  // Overlays
  spotlightOpen: boolean
  launchpadOpen: boolean
  missionControlOpen: boolean
  notificationCenterOpen: boolean
  controlCenterOpen: boolean
  shortcutsOpen: boolean
  quickLookItem: QuickLookItem | null
  contextMenu: ContextMenuState
  selectedDesktopIcon: AppId | null
  recentSearches: string[]

  // Boot & View Mode
  booted: boolean
  simpleView: boolean

  // Preferences (persisted)
  wallpaperId: string
  soundEnabled: boolean
  reducedMotion: boolean
  highVibrancy: boolean
  ambientEffects: boolean
  showWidgets: boolean
  dockMagnification: boolean
  appearanceMode: 'light' | 'dark'

  // Simulated Control Centre States
  wifiEnabled: boolean
  bluetoothEnabled: boolean
  focusMode: boolean
  brightness: number
  volume: number

  // Draggable Desktop Icon & Widget Offsets
  iconPositions: Partial<Record<AppId, WindowPosition>>
  widgetPositions: Partial<Record<WidgetId, WindowPosition>>

  // Notifications
  notifications: NotificationItem[]
  disabledNotificationCategories: string[]

  // Virtual Finder Folders & Journal Notes
  virtualFolders: Array<{ id: string; name: string; createdAt: string }>
  journalNotes: JournalNote[]

  // Actions: Windows
  openApp: (appId: AppId, payload?: Record<string, unknown>, targetSpaceId?: string) => void
  closeWindow: (windowId: string) => void
  minimizeWindow: (windowId: string) => void
  toggleMaximizeWindow: (windowId: string) => void
  focusWindow: (windowId: string) => void
  updateWindowPosition: (windowId: string, position: WindowPosition) => void
  updateWindowSize: (windowId: string, size: WindowSize, position?: WindowPosition) => void
  snapWindow: (windowId: string, zone: SnapZone) => void
  resetWindows: () => void
  cycleActiveWindow: () => void

  // Actions: Virtual Desktops
  switchSpace: (spaceId: string) => void
  createSpace: (name: string) => void
  renameSpace: (spaceId: string, name: string) => void
  deleteSpace: (spaceId: string) => void
  moveWindowToSpace: (windowId: string, spaceId: string) => void

  // Actions: Stage Manager
  setStageManagerEnabled: (enabled: boolean) => void
  activateStageGroup: (groupId: string) => void
  createStageGroup: (name: string) => void
  addAppToStageGroup: (groupId: string, appId: AppId) => void
  removeAppFromStageGroup: (groupId: string, appId: AppId) => void

  // Overlays
  setSpotlightOpen: (open: boolean) => void
  setLaunchpadOpen: (open: boolean) => void
  setMissionControlOpen: (open: boolean) => void
  setNotificationCenterOpen: (open: boolean) => void
  setControlCenterOpen: (open: boolean) => void
  setShortcutsOpen: (open: boolean) => void
  setQuickLookItem: (item: QuickLookItem | null) => void
  openContextMenu: (x: number, y: number, target?: 'desktop' | 'icon' | 'dock', iconId?: AppId) => void
  closeContextMenu: () => void
  closeAllOverlays: () => void
  setSelectedDesktopIcon: (appId: AppId | null) => void
  addRecentSearch: (term: string) => void

  // System & Preferences
  finishBoot: () => void
  replayBoot: () => void
  setSimpleView: (enabled: boolean) => void
  setWallpaperId: (id: string) => void
  setSoundEnabled: (enabled: boolean) => void
  setReducedMotion: (enabled: boolean) => void
  setHighVibrancy: (enabled: boolean) => void
  setAmbientEffects: (enabled: boolean) => void
  setShowWidgets: (enabled: boolean) => void
  setDockMagnification: (enabled: boolean) => void
  setAppearanceMode: (mode: 'light' | 'dark') => void

  // Control Centre simulated toggles
  setWifiEnabled: (enabled: boolean) => void
  setBluetoothEnabled: (enabled: boolean) => void
  setFocusMode: (enabled: boolean) => void
  setBrightness: (val: number) => void
  setVolume: (val: number) => void

  // Positions
  setIconPosition: (appId: AppId, pos: WindowPosition) => void
  setWidgetPosition: (widgetId: WidgetId, pos: WindowPosition) => void
  resetDesktopLayout: () => void

  // Notifications
  dismissNotification: (id: string) => void
  toggleNotificationRead: (id: string) => void
  clearAllNotifications: () => void
  markAllNotificationsRead: () => void
  toggleNotificationCategory: (cat: string) => void

  // Virtual Folders & Journal
  addVirtualFolder: (name: string) => void
  renameVirtualFolder: (id: string, name: string) => void
  deleteVirtualFolder: (id: string) => void
  addJournalNote: (note: Omit<JournalNote, 'id' | 'createdAt' | 'updatedAt'>) => string
  updateJournalNote: (id: string, patch: Partial<JournalNote>) => void
  deleteJournalNote: (id: string) => void
}

function getCenteredPosition(size: WindowSize, openCount: number): WindowPosition {
  if (typeof window === 'undefined') {
    return { x: 100 + openCount * 24, y: 60 + openCount * 24 }
  }
  const vw = window.innerWidth
  const vh = window.innerHeight
  const offset = (openCount % 6) * 24
  const x = Math.max(20, Math.min(vw - size.width - 20, Math.round((vw - size.width) / 2) + offset - 20))
  const y = Math.max(
    MENUBAR_HEIGHT + 14,
    Math.min(vh - size.height - DOCK_CLEARANCE, Math.round((vh - size.height - 40) / 2) + offset - 18),
  )
  return { x, y }
}

const getInitialBooted = (): boolean => {
  if (typeof window === 'undefined') return true
  try {
    return sessionStorage.getItem('subash_os_booted') === '1'
  } catch {
    return false
  }
}

export const useOSStore = create<OSStore>()(
  persist(
    (set, get) => ({
      windows: {},
      activeWindowId: null,
      topZIndex: 20,
      bouncingAppId: null,

      spaces: DEFAULT_SPACES,
      activeSpaceId: 'space-1',

      stageManagerEnabled: false,
      stageGroups: DEFAULT_STAGE_GROUPS,
      activeStageGroupId: 'grp-dev',

      spotlightOpen: false,
      launchpadOpen: false,
      missionControlOpen: false,
      notificationCenterOpen: false,
      controlCenterOpen: false,
      shortcutsOpen: false,
      quickLookItem: null,
      contextMenu: { isOpen: false, x: 0, y: 0, target: 'desktop' },
      selectedDesktopIcon: null,
      recentSearches: ['JARVIS', 'Architecture Lab', 'Skill Tree'],

      booted: getInitialBooted(),
      simpleView: false,

      wallpaperId: 'monterey-pink-purple',
      soundEnabled: false,
      reducedMotion: false,
      highVibrancy: true,
      ambientEffects: true,
      showWidgets: true,
      dockMagnification: true,
      appearanceMode: 'light',

      wifiEnabled: true,
      bluetoothEnabled: true,
      focusMode: false,
      brightness: 100,
      volume: 65,

      iconPositions: {},
      widgetPositions: {},

      notifications: INITIAL_NOTIFICATIONS,
      disabledNotificationCategories: [],

      virtualFolders: [],
      journalNotes: INITIAL_JOURNAL_NOTES,

      openApp: (appId, payload, targetSpaceId) => {
        const meta = APP_MAP[appId]
        if (!meta) return

        const state = get()
        const existing = state.windows[appId]
        const nextZ = state.topZIndex + 1
        const destSpace = targetSpaceId ?? state.activeSpaceId

        playOSSound('open', state.soundEnabled)

        if (existing && existing.isOpen) {
          set({
            windows: {
              ...state.windows,
              [appId]: {
                ...existing,
                isMinimized: false,
                spaceId: targetSpaceId ?? existing.spaceId,
                zIndex: nextZ,
                payload: payload ?? existing.payload,
              },
            },
            activeSpaceId: targetSpaceId ?? existing.spaceId,
            activeWindowId: appId,
            topZIndex: nextZ,
            spotlightOpen: false,
            launchpadOpen: false,
            missionControlOpen: false,
            quickLookItem: null,
            contextMenu: { ...state.contextMenu, isOpen: false },
          })
          return
        }

        const openCount = Object.values(state.windows).filter(
          (w) => w.isOpen && w.spaceId === destSpace,
        ).length
        const vw = typeof window !== 'undefined' ? window.innerWidth : 1280
        const vh = typeof window !== 'undefined' ? window.innerHeight : 800

        const width = Math.min(meta.defaultSize.width, vw - 40)
        const height = Math.min(meta.defaultSize.height, vh - MENUBAR_HEIGHT - DOCK_CLEARANCE - 16)
        const size = { width, height }
        const position = getCenteredPosition(size, openCount)

        set({
          bouncingAppId: appId,
          windows: {
            ...state.windows,
            [appId]: {
              id: appId,
              appId,
              spaceId: destSpace,
              title: meta.name,
              isOpen: true,
              isMinimized: false,
              isMaximized: false,
              zIndex: nextZ,
              position,
              size,
              minSize: meta.minSize,
              payload,
            },
          },
          activeSpaceId: destSpace,
          activeWindowId: appId,
          topZIndex: nextZ,
          spotlightOpen: false,
          launchpadOpen: false,
          missionControlOpen: false,
          notificationCenterOpen: false,
          controlCenterOpen: false,
          quickLookItem: null,
          contextMenu: { ...state.contextMenu, isOpen: false },
        })

        setTimeout(() => {
          if (get().bouncingAppId === appId) {
            set({ bouncingAppId: null })
          }
        }, 650)
      },

      closeWindow: (windowId) => {
        const state = get()
        const target = state.windows[windowId]
        if (!target) return

        playOSSound('close', state.soundEnabled)

        const remaining = { ...state.windows }
        delete remaining[windowId]

        const nextTop = Object.values(remaining)
          .filter((w) => w.isOpen && !w.isMinimized && w.spaceId === state.activeSpaceId)
          .sort((a, b) => b.zIndex - a.zIndex)[0]

        set({
          windows: remaining,
          activeWindowId: nextTop ? nextTop.id : null,
        })
      },

      minimizeWindow: (windowId) => {
        const state = get()
        const target = state.windows[windowId]
        if (!target) return

        playOSSound('minimize', state.soundEnabled)

        const updatedWindows = {
          ...state.windows,
          [windowId]: { ...target, isMinimized: true },
        }
        const nextTop = Object.values(updatedWindows)
          .filter((w) => w.isOpen && !w.isMinimized && w.spaceId === state.activeSpaceId)
          .sort((a, b) => b.zIndex - a.zIndex)[0]

        set({
          windows: updatedWindows,
          activeWindowId: nextTop ? nextTop.id : null,
        })
      },

      toggleMaximizeWindow: (windowId) => {
        const state = get()
        const target = state.windows[windowId]
        if (!target) return
        const nextZ = state.topZIndex + 1

        playOSSound('click', state.soundEnabled)

        set({
          windows: {
            ...state.windows,
            [windowId]: {
              ...target,
              isMaximized: !target.isMaximized,
              isMinimized: false,
              zIndex: nextZ,
            },
          },
          activeWindowId: windowId,
          topZIndex: nextZ,
        })
      },

      focusWindow: (windowId) => {
        const state = get()
        const target = state.windows[windowId]
        if (!target) return
        const nextZ = state.topZIndex + 1
        set({
          windows: {
            ...state.windows,
            [windowId]: {
              ...target,
              isMinimized: false,
              zIndex: nextZ,
            },
          },
          activeSpaceId: target.spaceId,
          activeWindowId: windowId,
          topZIndex: nextZ,
          missionControlOpen: false,
        })
      },

      updateWindowPosition: (windowId, position) => {
        const state = get()
        const target = state.windows[windowId]
        if (!target) return
        set({
          windows: {
            ...state.windows,
            [windowId]: { ...target, position, isMaximized: false },
          },
        })
      },

      updateWindowSize: (windowId, size, position) => {
        const state = get()
        const target = state.windows[windowId]
        if (!target) return
        set({
          windows: {
            ...state.windows,
            [windowId]: {
              ...target,
              size,
              position: position ?? target.position,
              isMaximized: false,
            },
          },
        })
      },

      snapWindow: (windowId, zone) => {
        if (!zone || typeof window === 'undefined') return
        const state = get()
        const target = state.windows[windowId]
        if (!target) return

        const vw = window.innerWidth
        const vh = window.innerHeight
        const usableH = vh - MENUBAR_HEIGHT - DOCK_CLEARANCE
        const pad = 10

        if (zone === 'top') {
          set({
            windows: {
              ...state.windows,
              [windowId]: { ...target, isMaximized: true },
            },
          })
          return
        }

        const halfW = Math.floor((vw - pad * 3) / 2)
        const position: WindowPosition = {
          x: zone === 'left' ? pad : halfW + pad * 2,
          y: MENUBAR_HEIGHT + pad,
        }
        const size: WindowSize = {
          width: Math.max(target.minSize.width, halfW),
          height: Math.max(target.minSize.height, usableH - pad * 2),
        }

        set({
          windows: {
            ...state.windows,
            [windowId]: {
              ...target,
              position,
              size,
              isMaximized: false,
            },
          },
        })
      },

      resetWindows: () => {
        set({ windows: {}, activeWindowId: null })
      },

      cycleActiveWindow: () => {
        const state = get()
        const spaceWins = Object.values(state.windows)
          .filter((w) => w.isOpen && !w.isMinimized && w.spaceId === state.activeSpaceId)
          .sort((a, b) => b.zIndex - a.zIndex)
        if (spaceWins.length < 2) return
        const currentIdx = spaceWins.findIndex((w) => w.id === state.activeWindowId)
        const nextWin = spaceWins[(currentIdx + 1) % spaceWins.length]
        if (nextWin) get().focusWindow(nextWin.id)
      },

      switchSpace: (spaceId) => {
        const state = get()
        if (!state.spaces.some((s) => s.id === spaceId)) return
        const topInSpace = Object.values(state.windows)
          .filter((w) => w.isOpen && !w.isMinimized && w.spaceId === spaceId)
          .sort((a, b) => b.zIndex - a.zIndex)[0]
        set({
          activeSpaceId: spaceId,
          activeWindowId: topInSpace ? topInSpace.id : null,
        })
      },

      createSpace: (name) => {
        const id = `space-${Date.now()}`
        set((s) => ({
          spaces: [...s.spaces, { id, name: name.trim() || `Desktop ${s.spaces.length + 1}`, accent: '#6366f1' }],
          activeSpaceId: id,
        }))
      },

      renameSpace: (spaceId, name) =>
        set((s) => ({
          spaces: s.spaces.map((sp) => (sp.id === spaceId ? { ...sp, name } : sp)),
        })),

      deleteSpace: (spaceId) =>
        set((s) => {
          if (s.spaces.length <= 1) return s
          const hasWindows = Object.values(s.windows).some((w) => w.isOpen && w.spaceId === spaceId)
          if (hasWindows) return s
          const nextSpaces = s.spaces.filter((sp) => sp.id !== spaceId)
          return {
            spaces: nextSpaces,
            activeSpaceId: s.activeSpaceId === spaceId ? nextSpaces[0].id : s.activeSpaceId,
          }
        }),

      moveWindowToSpace: (windowId, spaceId) =>
        set((s) => {
          const win = s.windows[windowId]
          if (!win) return s
          return {
            windows: {
              ...s.windows,
              [windowId]: { ...win, spaceId },
            },
          }
        }),

      setStageManagerEnabled: (enabled) => set({ stageManagerEnabled: enabled }),

      activateStageGroup: (groupId) => {
        const state = get()
        const group = state.stageGroups.find((g) => g.id === groupId)
        if (!group) return
        set({ activeStageGroupId: groupId })
        group.appIds.forEach((appId) => {
          get().openApp(appId, undefined, state.activeSpaceId)
        })
      },

      createStageGroup: (name) =>
        set((s) => {
          const id = `grp-${Date.now()}`
          return {
            stageGroups: [...s.stageGroups, { id, name, appIds: ['finder'] }],
            activeStageGroupId: id,
          }
        }),

      addAppToStageGroup: (groupId, appId) =>
        set((s) => ({
          stageGroups: s.stageGroups.map((g) =>
            g.id === groupId && !g.appIds.includes(appId)
              ? { ...g, appIds: [...g.appIds, appId] }
              : g,
          ),
        })),

      removeAppFromStageGroup: (groupId, appId) =>
        set((s) => ({
          stageGroups: s.stageGroups.map((g) =>
            g.id === groupId
              ? { ...g, appIds: g.appIds.filter((id) => id !== appId) }
              : g,
          ),
        })),

      setSpotlightOpen: (open) =>
        set((s) => ({
          spotlightOpen: open,
          launchpadOpen: open ? false : s.launchpadOpen,
          missionControlOpen: open ? false : s.missionControlOpen,
          notificationCenterOpen: open ? false : s.notificationCenterOpen,
          controlCenterOpen: open ? false : s.controlCenterOpen,
          contextMenu: { ...s.contextMenu, isOpen: false },
        })),

      setLaunchpadOpen: (open) =>
        set((s) => ({
          launchpadOpen: open,
          spotlightOpen: open ? false : s.spotlightOpen,
          missionControlOpen: open ? false : s.missionControlOpen,
          notificationCenterOpen: open ? false : s.notificationCenterOpen,
          controlCenterOpen: open ? false : s.controlCenterOpen,
          contextMenu: { ...s.contextMenu, isOpen: false },
        })),

      setMissionControlOpen: (open) =>
        set((s) => ({
          missionControlOpen: open,
          spotlightOpen: open ? false : s.spotlightOpen,
          launchpadOpen: open ? false : s.launchpadOpen,
          notificationCenterOpen: open ? false : s.notificationCenterOpen,
          controlCenterOpen: open ? false : s.controlCenterOpen,
          contextMenu: { ...s.contextMenu, isOpen: false },
        })),

      setNotificationCenterOpen: (open) =>
        set((s) => ({
          notificationCenterOpen: open,
          controlCenterOpen: open ? false : s.controlCenterOpen,
          spotlightOpen: open ? false : s.spotlightOpen,
          launchpadOpen: open ? false : s.launchpadOpen,
          missionControlOpen: open ? false : s.missionControlOpen,
          contextMenu: { ...s.contextMenu, isOpen: false },
        })),

      setControlCenterOpen: (open) =>
        set((s) => ({
          controlCenterOpen: open,
          notificationCenterOpen: open ? false : s.notificationCenterOpen,
          spotlightOpen: open ? false : s.spotlightOpen,
          launchpadOpen: open ? false : s.launchpadOpen,
          missionControlOpen: open ? false : s.missionControlOpen,
          contextMenu: { ...s.contextMenu, isOpen: false },
        })),

      setShortcutsOpen: (open) => set({ shortcutsOpen: open }),
      setQuickLookItem: (item) => set({ quickLookItem: item }),

      openContextMenu: (x, y, target = 'desktop', iconId) =>
        set({
          contextMenu: { isOpen: true, x, y, target, iconId },
          controlCenterOpen: false,
          notificationCenterOpen: false,
        }),

      closeContextMenu: () =>
        set((s) => ({
          contextMenu: { ...s.contextMenu, isOpen: false },
        })),

      closeAllOverlays: () =>
        set((s) => ({
          spotlightOpen: false,
          launchpadOpen: false,
          missionControlOpen: false,
          notificationCenterOpen: false,
          controlCenterOpen: false,
          shortcutsOpen: false,
          quickLookItem: null,
          contextMenu: { ...s.contextMenu, isOpen: false },
        })),

      setSelectedDesktopIcon: (appId) => set({ selectedDesktopIcon: appId }),

      addRecentSearch: (term) => {
        const clean = term.trim()
        if (!clean) return
        set((s) => ({
          recentSearches: [clean, ...s.recentSearches.filter((t) => t !== clean)].slice(0, 5),
        }))
      },

      finishBoot: () => {
        try {
          sessionStorage.setItem('subash_os_booted', '1')
        } catch {
          // ignore
        }
        playOSSound('chime', get().soundEnabled)
        set({ booted: true })
      },

      replayBoot: () => {
        try {
          sessionStorage.removeItem('subash_os_booted')
        } catch {
          // ignore
        }
        set({ booted: false, controlCenterOpen: false })
      },

      setSimpleView: (enabled) => set({ simpleView: enabled, controlCenterOpen: false }),
      setWallpaperId: (id) => set({ wallpaperId: id }),
      setSoundEnabled: (enabled) => set({ soundEnabled: enabled }),
      setReducedMotion: (enabled) => set({ reducedMotion: enabled }),
      setHighVibrancy: (enabled) => set({ highVibrancy: enabled }),
      setAmbientEffects: (enabled) => set({ ambientEffects: enabled }),
      setShowWidgets: (enabled) => set({ showWidgets: enabled }),
      setDockMagnification: (enabled) => set({ dockMagnification: enabled }),
      setAppearanceMode: (mode) => set({ appearanceMode: mode }),

      setWifiEnabled: (enabled) => set({ wifiEnabled: enabled }),
      setBluetoothEnabled: (enabled) => set({ bluetoothEnabled: enabled }),
      setFocusMode: (enabled) => set({ focusMode: enabled }),
      setBrightness: (val) => set({ brightness: val }),
      setVolume: (val) => set({ volume: val, soundEnabled: val > 0 ? get().soundEnabled : false }),

      setIconPosition: (appId, pos) =>
        set((s) => ({
          iconPositions: { ...s.iconPositions, [appId]: pos },
        })),

      setWidgetPosition: (widgetId, pos) =>
        set((s) => ({
          widgetPositions: { ...s.widgetPositions, [widgetId]: pos },
        })),

      resetDesktopLayout: () =>
        set({ iconPositions: {}, widgetPositions: {}, windows: {}, activeWindowId: null }),

      addVirtualFolder: (name) =>
        set((s) => ({
          virtualFolders: [
            ...s.virtualFolders,
            {
              id: `vf-${Date.now()}`,
              name,
              createdAt: new Date().toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              }),
            },
          ],
        })),

      renameVirtualFolder: (id, name) =>
        set((s) => ({
          virtualFolders: s.virtualFolders.map((f) => (f.id === id ? { ...f, name } : f)),
        })),

      deleteVirtualFolder: (id) =>
        set((s) => ({
          virtualFolders: s.virtualFolders.filter((f) => f.id !== id),
        })),

      addJournalNote: (note) => {
        const id = `note-${Date.now()}`
        const stamp = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        set((s) => ({
          journalNotes: [
            { ...note, id, createdAt: stamp, updatedAt: stamp },
            ...s.journalNotes,
          ],
        }))
        return id
      },

      updateJournalNote: (id, patch) =>
        set((s) => ({
          journalNotes: s.journalNotes.map((n) =>
            n.id === id
              ? {
                  ...n,
                  ...patch,
                  updatedAt: new Date().toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  }),
                }
              : n,
          ),
        })),

      deleteJournalNote: (id) =>
        set((s) => ({
          journalNotes: s.journalNotes.filter((n) => n.id !== id),
        })),

      dismissNotification: (id) =>
        set((s) => ({
          notifications: s.notifications.filter((n) => n.id !== id),
        })),

      toggleNotificationRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) =>
            n.id === id ? { ...n, read: !n.read } : n,
          ),
        })),

      clearAllNotifications: () => set({ notifications: [] }),

      markAllNotificationsRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        })),

      toggleNotificationCategory: (cat) =>
        set((s) => ({
          disabledNotificationCategories: s.disabledNotificationCategories.includes(cat)
            ? s.disabledNotificationCategories.filter((c) => c !== cat)
            : [...s.disabledNotificationCategories, cat],
        })),
    }),
    {
      name: 'subash-os-preferences-v3',
      partialize: (state) => ({
        wallpaperId: state.wallpaperId,
        soundEnabled: state.soundEnabled,
        reducedMotion: state.reducedMotion,
        highVibrancy: state.highVibrancy,
        ambientEffects: state.ambientEffects,
        showWidgets: state.showWidgets,
        dockMagnification: state.dockMagnification,
        appearanceMode: state.appearanceMode,
        simpleView: state.simpleView,
        recentSearches: state.recentSearches,
        spaces: state.spaces,
        activeSpaceId: state.activeSpaceId,
        stageManagerEnabled: state.stageManagerEnabled,
        stageGroups: state.stageGroups,
        journalNotes: state.journalNotes,
      }),
    },
  ),
)
