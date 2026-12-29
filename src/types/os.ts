export type AppId =
  | 'finder'
  | 'about'
  | 'projects'
  | 'skills'
  | 'resume'
  | 'terminal'
  | 'safari'
  | 'mail'
  | 'calendar'
  | 'notes'
  | 'activity'
  | 'architecture'
  | 'github'
  | 'settings'
  | 'jarvis'
  | 'trash'

export type SnapZone =
  | 'left'
  | 'right'
  | 'top'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'
  | null

export interface WindowSize {
  width: number
  height: number
}

export interface WindowPosition {
  x: number
  y: number
}

export interface VirtualDesktop {
  id: string
  name: string
  accent: string
}

export interface StageGroup {
  id: string
  name: string
  appIds: AppId[]
}

export interface JournalNote {
  id: string
  title: string
  category:
    | 'Programming Notes'
    | 'AI & Machine Learning'
    | 'Full-Stack Development'
    | 'Project Development'
    | 'Debugging Stories'
    | 'Technical Decisions'
    | 'Learning Reflections'
    | 'Ideas & Experiments'
  content: string
  tags: string[]
  pinned: boolean
  projectId?: string
  createdAt: string
  updatedAt: string
}

export interface QuickLookItem {
  id: string
  title: string
  kind: 'Project' | 'Document' | 'Skill' | 'Note'
  subtitle: string
  projectId?: string
  appId?: AppId
  description?: string
  techStack?: string[]
  architecture?: string
  navList?: QuickLookItem[]
}

export interface LaunchpadFolder {
  id: string
  name: string
  appIds: AppId[]
}

export type FinderTag =
  | 'Featured'
  | 'AI'
  | 'Full Stack'
  | 'Research'
  | 'Completed'
  | 'In Progress'
  | 'Important'

export interface WindowState {
  id: string
  appId: AppId
  spaceId: string
  title: string
  isOpen: boolean
  isMinimized: boolean
  isMaximized: boolean
  zIndex: number
  position: WindowPosition
  size: WindowSize
  minSize: WindowSize
  prevBounds?: { position: WindowPosition; size: WindowSize }
  /** Optional payload passed when launching an app (e.g., selected project or URL) */
  payload?: Record<string, unknown>
}

export interface AppMetadata {
  id: AppId
  name: string
  subtitle: string
  category: 'Core' | 'Portfolio' | 'Utilities' | 'System'
  defaultSize: WindowSize
  minSize: WindowSize
  pinnedInDock: boolean
  showOnDesktop?: boolean
  desktopLabel?: string
  resizable?: boolean
}

export interface ProjectItem {
  id: string
  name: string
  tagline: string
  category: 'AI & Agents' | 'Full-Stack Web' | 'Civic Tech' | 'Healthcare Prototype'
  summary: string
  features: string[]
  techStack: string[]
  architecture?: string
  statusNote?: string
  isPrototype?: boolean
  githubUrl?: string
  demoUrl?: string
}

export type SkillCategory =
  | 'Frontend'
  | 'Programming'
  | 'Backend'
  | 'Database'
  | 'AI/ML'
  | 'Tools'

export interface SkillItem {
  id: string
  name: string
  category: SkillCategory
  description: string
  projectIds: string[]
  verifiedSource: 'Core Skill' | 'Project Stack'
}

export interface WallpaperOption {
  id: string
  name: string
  subtitle: string
  background: string
  accent: string
}

export interface ContextMenuState {
  isOpen: boolean
  x: number
  y: number
  target: 'desktop' | 'icon' | 'dock'
  iconId?: AppId
}

export interface NotificationItem {
  id: string
  title: string
  message: string
  time: string
  category: 'Project Updates' | 'Portfolio' | 'Milestones' | 'System'
  read: boolean
  appId?: AppId
  payload?: Record<string, unknown>
}

export type WidgetId = 'welcome' | 'workspace' | 'profile' | 'quickAccess' | 'learning'

export interface WidgetPosition {
  x: number
  y: number
}

