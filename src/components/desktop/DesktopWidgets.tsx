import React, { useEffect, useState } from 'react'
import {
  ArrowUpRight,
  Bot,
  Code2,
  FileText,
  FolderKanban,
  GraduationCap,
  Mail,
} from 'lucide-react'
import { PROFILE } from '../../data/profile'
import { useOSStore } from '../../store/useOSStore'
import type { WidgetId } from '../../types/os'
import { cn } from '../../utils/cn'
import { GitHubIcon } from '../icons/BrandIcons'

function getGreeting(hour: number): string {
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

interface DraggableWidgetProps {
  id: WidgetId
  className?: string
  children: React.ReactNode
}

const DraggableWidget: React.FC<DraggableWidgetProps> = ({ id, className, children }) => {
  const savedPos = useOSStore((s) => s.widgetPositions[id])
  const setWidgetPosition = useOSStore((s) => s.setWidgetPosition)
  const [dragging, setDragging] = useState(false)

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button, a')) return
    e.stopPropagation()
    const startX = e.clientX
    const startY = e.clientY
    const origX = savedPos?.x ?? 0
    const origY = savedPos?.y ?? 0
    setDragging(true)

    const onMove = (ev: MouseEvent) => {
      setWidgetPosition(id, {
        x: origX + (ev.clientX - startX),
        y: origY + (ev.clientY - startY),
      })
    }

    const onUp = () => {
      setDragging(false)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  return (
    <div
      onMouseDown={handleMouseDown}
      style={
        savedPos
          ? { transform: `translate3d(${savedPos.x}px, ${savedPos.y}px, 0)` }
          : undefined
      }
      className={cn(
        'pointer-events-auto rounded-2xl border border-white/12 bg-slate-900/38 backdrop-blur-2xl shadow-[0_14px_40px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.14)] transition-[border-color,background-color] duration-200 hover:border-white/22 hover:bg-slate-900/48',
        dragging ? 'cursor-grabbing ring-1 ring-sky-400/40' : 'cursor-grab',
        className,
      )}
    >
      {children}
    </div>
  )
}

export const DesktopWidgets: React.FC = () => {
  const showWidgets = useOSStore((s) => s.showWidgets)
  const focusMode = useOSStore((s) => s.focusMode)
  const reducedMotion = useOSStore((s) => s.reducedMotion)
  const openApp = useOSStore((s) => s.openApp)

  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(t)
  }, [])

  if (!showWidgets) return null

  const timeStr = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
  const dateStr = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
  const greeting = getGreeting(now.getHours())

  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-y-8 left-5 right-32 z-10 flex flex-col justify-between py-3 transition-opacity duration-300',
        focusMode ? 'opacity-35' : 'opacity-100',
      )}
    >
      {/* Top / Left Welcome & Clock Area */}
      <div className="flex flex-wrap items-start gap-4">
        <DraggableWidget id="welcome" className="w-full max-w-[360px] p-4.5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex h-2 w-2 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.8)]" />
                <span className="text-[10.5px] font-semibold tracking-[0.16em] text-sky-300 uppercase">
                  SUBASH OS
                </span>
              </div>
              <h1 className="mt-1.5 text-lg font-semibold tracking-tight text-white">
                Welcome to my workspace.
              </h1>
              <p className="mt-0.5 text-[11.5px] text-slate-300">
                AI &amp; Data Science Student | Developer | Builder
              </p>
            </div>

            {/* Subtle animated orbital element */}
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/8 ring-1 ring-white/15">
              <div
                className={cn(
                  'h-4 w-4 rounded-full bg-gradient-to-tr from-sky-400 to-violet-400 opacity-85',
                  !reducedMotion && 'animate-pulse',
                )}
              />
            </div>
          </div>

          <div className="mt-4 flex items-end justify-between border-t border-white/10 pt-3">
            <div>
              <div className="text-[11px] font-medium text-sky-200/90">{greeting}, Visitor</div>
              <div className="text-[11px] text-slate-400">{dateStr}</div>
            </div>
            <div className="text-2xl font-light tracking-tight text-white tabular-nums">
              {timeStr}
            </div>
          </div>
        </DraggableWidget>

        {/* Compact Developer Profile & Learning Widgets (hidden on narrower tablet widths to stay uncluttered) */}
        <div className="hidden lg:flex flex-col gap-3">
          <DraggableWidget id="profile" className="w-[260px] p-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/20 text-sky-300 ring-1 ring-sky-400/25">
                <GraduationCap className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white">{PROFILE.name}</div>
                <div className="truncate text-[10.5px] text-slate-300">
                  AI &amp; Data Science Student
                </div>
              </div>
            </div>
            <div className="mt-2 text-[11px] text-slate-400">
              {PROFILE.education.institution}
            </div>
          </DraggableWidget>

          <DraggableWidget id="learning" className="w-[260px] p-3.5">
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold tracking-wider text-slate-400 uppercase">
              <Code2 className="h-3.5 w-3.5 text-indigo-300" />
              Focus Areas
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {['Programming', 'Full-stack development', 'AI projects'].map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-white/10 bg-white/6 px-2 py-0.5 text-[10.5px] text-slate-200"
                >
                  {tag}
                </span>
              ))}
            </div>
          </DraggableWidget>
        </div>
      </div>

      {/* Centre / Lower Developer Workspace & Quick Access */}
      <div className="flex flex-wrap items-end gap-3.5">
        <DraggableWidget id="workspace" className="w-full max-w-[440px] p-4">
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-semibold tracking-[0.15em] text-slate-300 uppercase">
              DEVELOPER WORKSPACE
            </span>
            <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-medium text-violet-200 ring-1 ring-violet-400/25">
              Featured: JARVIS
            </span>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-700 text-white shadow">
                <Bot className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white">JARVIS AI Assistant</div>
                <div className="truncate text-[11px] text-slate-300">
                  Voice, Text &amp; Text-to-Voice (Python + Pipecat)
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => openApp('projects', { projectId: 'jarvis' })}
              className="shrink-0 rounded-lg bg-white/12 px-2.5 py-1.5 text-[11px] font-medium text-white transition hover:bg-white/22"
            >
              Open Project
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-[11px]">
            <span className="text-slate-400">
              Role: <span className="text-slate-200">AI &amp; Data Science Student</span>
            </span>
            <div className="flex items-center gap-2">
              <a
                href={PROFILE.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md bg-white/8 px-2 py-1 text-slate-200 transition hover:bg-white/18 hover:text-white"
              >
                <GitHubIcon className="h-3 w-3" />
                GitHub
                <ArrowUpRight className="h-2.5 w-2.5 opacity-70" />
              </a>
              <button
                type="button"
                onClick={() => openApp('projects')}
                className="inline-flex items-center gap-1 rounded-md bg-blue-600/80 px-2.5 py-1 font-medium text-white transition hover:bg-blue-500"
              >
                <FolderKanban className="h-3 w-3" />
                Explore Projects
              </button>
            </div>
          </div>
        </DraggableWidget>

        <DraggableWidget id="quickAccess" className="hidden md:block p-3">
          <div className="mb-2 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
            Quick Access
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <a
              href={PROFILE.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-lg bg-white/8 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 transition hover:bg-white/16 hover:text-white"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              GitHub
            </a>
            <button
              type="button"
              onClick={() => openApp('projects')}
              className="flex items-center gap-1.5 rounded-lg bg-white/8 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 transition hover:bg-white/16 hover:text-white"
            >
              <FolderKanban className="h-3.5 w-3.5 text-sky-300" />
              Projects
            </button>
            <button
              type="button"
              onClick={() => openApp('resume')}
              className="flex items-center gap-1.5 rounded-lg bg-white/8 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 transition hover:bg-white/16 hover:text-white"
            >
              <FileText className="h-3.5 w-3.5 text-rose-300" />
              Resume
            </button>
            <button
              type="button"
              onClick={() => openApp('mail')}
              className="flex items-center gap-1.5 rounded-lg bg-white/8 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 transition hover:bg-white/16 hover:text-white"
            >
              <Mail className="h-3.5 w-3.5 text-blue-300" />
              Contact
            </button>
          </div>
        </DraggableWidget>
      </div>
    </div>
  )
}
