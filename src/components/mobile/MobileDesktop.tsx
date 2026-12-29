import React, { Suspense, useEffect, useState } from 'react'
import { ChevronLeft, Sparkles, Wifi } from 'lucide-react'
import { APPS, APP_MAP } from '../../data/apps'
import { WALLPAPERS } from '../../data/wallpapers'
import { useOSStore } from '../../store/useOSStore'
import type { AppId } from '../../types/os'
import { AppIcon } from '../icons/AppIcon'
import { renderAppContent } from '../window/WindowManager'

const MOBILE_DOCK_IDS: AppId[] = ['finder', 'projects', 'jarvis', 'resume']

export const MobileDesktop: React.FC = () => {
  const wallpaperId = useOSStore((s) => s.wallpaperId)
  const setSimpleView = useOSStore((s) => s.setSimpleView)
  const [activeApp, setActiveApp] = useState<AppId | null>(null)
  const [time, setTime] = useState(() =>
    new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
  )

  useEffect(() => {
    const t = setInterval(() => {
      setTime(new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }))
    }, 15000)
    return () => clearInterval(t)
  }, [])

  const wallpaper = WALLPAPERS.find((w) => w.id === wallpaperId) ?? WALLPAPERS[0]

  return (
    <div
      style={{ background: wallpaper.background }}
      className="relative flex h-screen w-screen flex-col overflow-hidden text-white select-none"
    >
      {/* Mobile Status Bar */}
      <header className="flex h-10 shrink-0 items-center justify-between px-5 text-xs font-semibold">
        <span>{time}</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSimpleView(true)}
            className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-sky-200"
          >
            <Sparkles className="h-3 w-3" />
            Simple View
          </button>
          <Wifi className="h-3.5 w-3.5 opacity-85" />
        </div>
      </header>

      {/* Mobile App Grid */}
      <div className="mac-scroll flex-1 overflow-y-auto px-5 pt-4 pb-28">
        <div className="mb-5 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xl">
          <div className="text-sm font-semibold">SUBASH OS</div>
          <div className="mt-0.5 text-xs text-sky-200">Subash P · B.Tech AI &amp; Data Science</div>
          <div className="mt-1 text-[11px] text-slate-300">Tap any app icon to launch</div>
        </div>

        <div className="grid grid-cols-4 gap-x-3 gap-y-5">
          {APPS.map((app) => (
            <button
              key={app.id}
              type="button"
              onClick={() => setActiveApp(app.id)}
              className="flex flex-col items-center gap-1.5 active:scale-95 transition-transform"
            >
              <AppIcon appId={app.id} size={54} />
              <span className="max-w-full truncate text-[11px] font-medium text-white drop-shadow">
                {app.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Bottom Dock */}
      <div className="pointer-events-none fixed inset-x-0 bottom-3 flex justify-center px-4">
        <nav className="mac-dock pointer-events-auto flex items-center gap-4 rounded-3xl px-5 py-2.5">
          {MOBILE_DOCK_IDS.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveApp(id)}
              aria-label={`Open ${APP_MAP[id].name}`}
              className="active:scale-90 transition-transform"
            >
              <AppIcon appId={id} size={46} />
            </button>
          ))}
        </nav>
      </div>

      {/* Full-Screen App Sheet */}
      {activeApp && (
        <div className="mac-window fixed inset-0 z-50 flex flex-col bg-[#121521]">
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-white/10 bg-white/[0.04] px-3">
            <button
              type="button"
              onClick={() => setActiveApp(null)}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-sky-300 hover:bg-white/10"
            >
              <ChevronLeft className="h-4 w-4" />
              Home
            </button>
            <span className="text-sm font-semibold text-white">{APP_MAP[activeApp].name}</span>
            <div className="w-14" aria-hidden="true" />
          </div>
          <div className="flex-1 overflow-hidden select-text">
            <Suspense
              fallback={
                <div className="flex h-full items-center justify-center text-xs text-slate-400">
                  Loading…
                </div>
              }
            >
              {renderAppContent(activeApp)}
            </Suspense>
          </div>
        </div>
      )}
    </div>
  )
}
