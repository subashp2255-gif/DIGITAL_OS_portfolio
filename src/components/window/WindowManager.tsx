import React, { Suspense, lazy } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useOSStore } from '../../store/useOSStore'
import type { AppId, WindowState } from '../../types/os'
import { AppWindow } from './AppWindow'

const FinderApp = lazy(() => import('../../apps/FinderApp'))
const AboutApp = lazy(() => import('../../apps/AboutApp'))
const ProjectsApp = lazy(() => import('../../apps/ProjectsApp'))
const SkillsApp = lazy(() => import('../../apps/SkillsApp'))
const ResumeApp = lazy(() => import('../../apps/ResumeApp'))
const TerminalApp = lazy(() => import('../../apps/TerminalApp'))
const SafariApp = lazy(() => import('../../apps/SafariApp'))
const MailApp = lazy(() => import('../../apps/MailApp'))
const CalendarApp = lazy(() => import('../../apps/CalendarApp'))
const SettingsApp = lazy(() => import('../../apps/SettingsApp'))
const NotesApp = lazy(() => import('../../apps/NotesApp'))
const ActivityMonitorApp = lazy(() => import('../../apps/ActivityMonitorApp'))
const ArchitectureApp = lazy(() => import('../../apps/ArchitectureApp'))
const JarvisApp = lazy(() => import('../../apps/JarvisApp'))
const TrashApp = lazy(() => import('../../apps/TrashApp'))

export function renderAppContent(appId: AppId, payload?: Record<string, unknown>) {
  switch (appId) {
    case 'finder':
      return <FinderApp payload={payload} />
    case 'about':
      return <AboutApp />
    case 'projects':
      return <ProjectsApp payload={payload} />
    case 'skills':
      return <SkillsApp payload={payload} />
    case 'resume':
      return <ResumeApp />
    case 'terminal':
      return <TerminalApp />
    case 'safari':
      return <SafariApp payload={payload} />
    case 'mail':
      return <MailApp />
    case 'calendar':
      return <CalendarApp />
    case 'notes':
      return <NotesApp />
    case 'activity':
      return <ActivityMonitorApp />
    case 'architecture':
      return <ArchitectureApp payload={payload} />
    case 'github':
      return <ActivityMonitorApp />
    case 'settings':
      return <SettingsApp />
    case 'jarvis':
      return <JarvisApp />
    case 'trash':
      return <TrashApp />
  }
}

const AppFallback: React.FC = () => (
  <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
    Loading application…
  </div>
)

export const WindowManager: React.FC = () => {
  const windows = useOSStore((s) => s.windows)
  const activeSpaceId = useOSStore((s) => s.activeSpaceId)
  const openWindows = Object.values(windows).filter(
    (w): w is WindowState => w.isOpen && w.spaceId === activeSpaceId,
  )

  return (
    <AnimatePresence>
      {openWindows.map((win) => (
        <AppWindow key={win.id} win={win}>
          <Suspense fallback={<AppFallback />}>
            {renderAppContent(win.appId, win.payload)}
          </Suspense>
        </AppWindow>
      ))}
    </AnimatePresence>
  )
}
