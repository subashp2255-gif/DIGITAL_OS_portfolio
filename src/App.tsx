import { useEffect, useState } from 'react'
import { BootScreen } from './components/desktop/BootScreen'
import { ContextMenu } from './components/desktop/ContextMenu'
import { Desktop } from './components/desktop/Desktop'
import { Dock } from './components/desktop/Dock'
import { KeyboardShortcutsModal } from './components/desktop/KeyboardShortcutsModal'
import { Launchpad } from './components/desktop/Launchpad'
import { MenuBar } from './components/desktop/MenuBar'
import { MissionControl } from './components/desktop/MissionControl'
import { NotificationCenter } from './components/desktop/NotificationCenter'
import { QuickLook } from './components/desktop/QuickLook'
import { Spotlight } from './components/desktop/Spotlight'
import { StageManager } from './components/desktop/StageManager'
import { MobileDesktop } from './components/mobile/MobileDesktop'
import { SimpleView } from './components/simple/SimpleView'
import { DialogHost } from './components/ui/DialogProvider'
import { WindowManager } from './components/window/WindowManager'
import { useOSStore } from './store/useOSStore'

export function App() {
  const simpleView = useOSStore((s) => s.simpleView)
  const reducedMotion = useOSStore((s) => s.reducedMotion)
  const appearanceMode = useOSStore((s) => s.appearanceMode)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  )

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    setIsMobile(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    document.body.classList.toggle('reduce-motion', reducedMotion)
  }, [reducedMotion])

  useEffect(() => {
    document.body.classList.toggle('theme-light', appearanceMode === 'light')
    document.body.classList.toggle('theme-dark', appearanceMode === 'dark')
  }, [appearanceMode])

  useEffect(() => {
    document.body.classList.toggle('desktop-locked', !simpleView)
  }, [simpleView])

  if (simpleView) {
    return (
      <>
        <SimpleView />
        <DialogHost />
      </>
    )
  }

  if (isMobile) {
    return (
      <>
        <BootScreen />
        <MobileDesktop />
        <DialogHost />
      </>
    )
  }

  return (
    <>
      <BootScreen />
      <Desktop>
        <MenuBar />
        <StageManager />
        <WindowManager />
        <Dock />
        <ContextMenu />
        <Spotlight />
        <Launchpad />
        <MissionControl />
        <NotificationCenter />
        <QuickLook />
        <KeyboardShortcutsModal />
      </Desktop>
      <DialogHost />
    </>
  )
}

export default App
