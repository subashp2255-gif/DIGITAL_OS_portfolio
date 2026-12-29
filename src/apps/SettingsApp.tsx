import React, { useState } from 'react'
import { Image, Monitor, RotateCcw, Sliders, Sparkles, Volume2 } from 'lucide-react'
import { osDialog } from '../components/ui/DialogProvider'
import { WALLPAPERS } from '../data/wallpapers'
import { useOSStore } from '../store/useOSStore'
import { cn } from '../utils/cn'

type SettingsTab = 'wallpaper' | 'accessibility' | 'system'

const SettingsApp: React.FC = () => {
  const [tab, setTab] = useState<SettingsTab>('wallpaper')
  const wallpaperId = useOSStore((s) => s.wallpaperId)
  const setWallpaperId = useOSStore((s) => s.setWallpaperId)
  const soundEnabled = useOSStore((s) => s.soundEnabled)
  const setSoundEnabled = useOSStore((s) => s.setSoundEnabled)
  const reducedMotion = useOSStore((s) => s.reducedMotion)
  const setReducedMotion = useOSStore((s) => s.setReducedMotion)
  const ambientEffects = useOSStore((s) => s.ambientEffects)
  const setAmbientEffects = useOSStore((s) => s.setAmbientEffects)
  const showWidgets = useOSStore((s) => s.showWidgets)
  const setShowWidgets = useOSStore((s) => s.setShowWidgets)
  const dockMagnification = useOSStore((s) => s.dockMagnification)
  const setDockMagnification = useOSStore((s) => s.setDockMagnification)
  const stageManagerEnabled = useOSStore((s) => s.stageManagerEnabled)
  const setStageManagerEnabled = useOSStore((s) => s.setStageManagerEnabled)
  const appearanceMode = useOSStore((s) => s.appearanceMode)
  const setAppearanceMode = useOSStore((s) => s.setAppearanceMode)
  const resetDesktopLayout = useOSStore((s) => s.resetDesktopLayout)
  const replayBoot = useOSStore((s) => s.replayBoot)
  const setSimpleView = useOSStore((s) => s.setSimpleView)

  const tabs: Array<{ id: SettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'wallpaper', label: 'Wallpaper', icon: Image },
    { id: 'accessibility', label: 'Motion & Sound', icon: Volume2 },
    { id: 'system', label: 'Desktop & Dock', icon: Monitor },
  ]

  return (
    <div className="flex h-full text-slate-100">
      <aside className="w-48 shrink-0 border-r border-white/10 bg-white/[0.03] p-3 space-y-1">
        <div className="px-2 pb-2 text-[10.5px] font-semibold tracking-wider text-slate-400 uppercase">
          System Settings
        </div>
        {tabs.map((t) => {
          const Icon = t.icon
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition',
                tab === t.id
                  ? 'bg-blue-600 text-white font-medium'
                  : 'text-slate-300 hover:bg-white/8 hover:text-white',
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          )
        })}
      </aside>

      <div className="mac-scroll flex-1 overflow-y-auto p-6">
        {tab === 'wallpaper' && (
          <div>
            <h2 className="text-base font-semibold text-white">Appearance &amp; Wallpaper</h2>
            <p className="mt-1 text-xs text-slate-400">
              Choose Light Glass or Dark Glass mode and select an original macOS-inspired wallpaper.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {(
                [
                  { id: 'light', label: 'Light Glass Mode', desc: 'Translucent bright frosted glass' },
                  { id: 'dark', label: 'Dark Glass Mode', desc: 'Deep midnight translucent glass' },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setAppearanceMode(mode.id)}
                  className={cn(
                    'rounded-xl border p-3 text-left transition',
                    appearanceMode === mode.id
                      ? 'border-blue-500 bg-blue-500/15'
                      : 'border-white/10 bg-white/[0.03] hover:bg-white/8',
                  )}
                >
                  <div className="text-xs font-semibold text-white">{mode.label}</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">{mode.desc}</div>
                </button>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-3">
              {WALLPAPERS.map((wp) => {
                const active = wallpaperId === wp.id
                return (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => setWallpaperId(wp.id)}
                    className={cn(
                      'group overflow-hidden rounded-xl border p-2 text-left transition',
                      active
                        ? 'border-blue-400 bg-blue-500/15'
                        : 'border-white/10 bg-white/[0.03] hover:bg-white/8',
                    )}
                  >
                    <div
                      style={{ background: wp.background }}
                      className="h-24 w-full rounded-lg ring-1 ring-white/15"
                    />
                    <div className="mt-2 px-1">
                      <div className="text-xs font-semibold text-white">{wp.name}</div>
                      <div className="text-[10.5px] text-slate-400">{wp.subtitle}</div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {tab === 'accessibility' && (
          <div className="space-y-3.5">
            <h2 className="text-base font-semibold text-white">Motion, Lighting &amp; Sound</h2>

            <SettingToggle
              title="Reduced Motion"
              description="Minimizes spring animations, Dock magnification, and transitions."
              checked={reducedMotion}
              onChange={setReducedMotion}
            />
            <SettingToggle
              title="Ambient Wallpaper Lighting"
              description="Subtle mouse-responsive atmospheric glow over the desktop."
              checked={ambientEffects}
              onChange={setAmbientEffects}
            />
            <SettingToggle
              title="System Sound Effects"
              description="Subtle synthesized audio feedback for window open, close, and chime."
              checked={soundEnabled}
              onChange={setSoundEnabled}
            />
          </div>
        )}

        {tab === 'system' && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-white">Desktop, Widgets &amp; Dock</h2>

            <SettingToggle
              title="Desktop Widgets"
              description="Show Welcome, Developer Workspace, and Quick Access widgets."
              checked={showWidgets}
              onChange={setShowWidgets}
            />
            <SettingToggle
              title="Stage Manager"
              description="Show left-side application group strip for workspace switching."
              checked={stageManagerEnabled}
              onChange={setStageManagerEnabled}
            />
            <SettingToggle
              title="Dock Magnification"
              description="Smoothly enlarge Dock icons as your cursor moves across them."
              checked={dockMagnification}
              onChange={setDockMagnification}
            />

            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-white">Recruiter-Friendly Simple View</div>
                  <div className="text-[11px] text-slate-400">
                    Switch to a clean single-page layout for fast scanning.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSimpleView(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-500"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Switch
                </button>
              </div>

              <div className="h-px bg-white/10" />

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-white">Reset Desktop Layout</div>
                  <div className="text-[11px] text-slate-400">
                    Closes windows and restores default icon &amp; widget positions.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await osDialog.confirm({
                      title: 'Reset Desktop Layout?',
                      message:
                        'This will close all open windows and restore default desktop icon and widget positions.',
                      confirmLabel: 'Reset Layout',
                      tone: 'warning',
                    })
                    if (ok) {
                      resetDesktopLayout()
                      osDialog.toast({
                        title: 'Desktop Layout Reset',
                        message: 'Icons, widgets, and windows restored.',
                        tone: 'success',
                      })
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>

              <div className="h-px bg-white/10" />

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-white">Replay Startup Sequence</div>
                  <div className="text-[11px] text-slate-400">
                    Preview the SUBASH OS animated boot screen again.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={replayBoot}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
                >
                  <Sliders className="h-3.5 w-3.5" />
                  Replay
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

const SettingToggle: React.FC<{
  title: string
  description: string
  checked: boolean
  onChange: (val: boolean) => void
}> = ({ title, description, checked, onChange }) => (
  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] p-4">
    <div>
      <div className="text-xs font-semibold text-white">{title}</div>
      <div className="mt-0.5 text-[11px] text-slate-400">{description}</div>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        'h-6 w-11 shrink-0 rounded-full p-0.5 transition',
        checked ? 'bg-blue-600' : 'bg-white/15',
      )}
    >
      <div
        className={cn(
          'h-5 w-5 rounded-full bg-white transition-transform',
          checked ? 'translate-x-5' : 'translate-x-0',
        )}
      />
    </button>
  </div>
)

export default SettingsApp
