import { useEffect, useState } from 'react'
import { AppExpose } from './components/desktop/AppExpose'
import { BootScreen } from './components/desktop/BootScreen'
import { ContextMenu } from './components/desktop/ContextMenu'
import { Desktop } from './components/desktop/Desktop'
import { Dock } from './components/desktop/Dock'
import { KeyboardShortcutsModal } from './components/desktop/KeyboardShortcutsModal'
import { Launchpad } from './components/desktop/Launchpad'
import { LockScreen } from './components/desktop/LockScreen'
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
  const accentColor = useOSStore((s) => s.accentColor)
  const glassOpacity = useOSStore((s) => s.glassOpacity)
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
    const resolved =
      appearanceMode === 'auto'
        ? new Date().getHours() >= 6 && new Date().getHours() < 19
          ? 'light'
          : 'dark'
        : appearanceMode
    document.body.classList.toggle('theme-light', resolved === 'light')
    document.body.classList.toggle('theme-dark', resolved === 'dark')
    document.documentElement.style.setProperty('--os-accent', accentColor)
    document.documentElement.style.setProperty('--os-glass-alpha', String(glassOpacity / 100))
  }, [appearanceMode, accentColor, glassOpacity])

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
        <AppExpose />
        <NotificationCenter />
        <QuickLook />
        <KeyboardShortcutsModal />
        <LockScreen />
      </Desktop>
      <DialogHost />
    </>
  )
}

export default App
