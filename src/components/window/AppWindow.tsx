import React, { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { APP_MAP } from '../../data/apps'
import { useOSStore } from '../../store/useOSStore'
import type { SnapZone, WindowState } from '../../types/os'
import { cn } from '../../utils/cn'
import { REDUCED_TRANSITION, WINDOW_SPRING } from '../../utils/motionPresets'

interface AppWindowProps {
  win: WindowState
  children: React.ReactNode
}

const MENUBAR_HEIGHT = 28
const DOCK_CLEARANCE = 82

export const AppWindow: React.FC<AppWindowProps> = ({ win, children }) => {
  const activeWindowId = useOSStore((s) => s.activeWindowId)
  const focusWindow = useOSStore((s) => s.focusWindow)
  const closeWindow = useOSStore((s) => s.closeWindow)
  const minimizeWindow = useOSStore((s) => s.minimizeWindow)
  const toggleMaximizeWindow = useOSStore((s) => s.toggleMaximizeWindow)
  const updateWindowPosition = useOSStore((s) => s.updateWindowPosition)
  const updateWindowSize = useOSStore((s) => s.updateWindowSize)
  const snapWindow = useOSStore((s) => s.snapWindow)
  const reducedMotion = useOSStore((s) => s.reducedMotion)

  const isFocused = activeWindowId === win.id
  const meta = APP_MAP[win.appId]
  const canResize = meta?.resizable !== false && !win.isMaximized

  const [snapPreview, setSnapPreview] = useState<SnapZone>(null)
  const [trafficHover, setTrafficHover] = useState(false)
  const dragRef = useRef<{
    startX: number
    startY: number
    origX: number
    origY: number
  } | null>(null)

  const resizeRef = useRef<{
    dir: 'e' | 's' | 'se'
    startX: number
    startY: number
    origW: number
    origH: number
  } | null>(null)

  const handleTitleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('[data-traffic-light]')) return
    focusWindow(win.id)
    if (win.isMaximized) return

    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: win.position.x,
      origY: win.position.y,
    }

    let currentSnap: SnapZone = null

    const onMove = (ev: MouseEvent) => {
      if (!dragRef.current) return
      const dx = ev.clientX - dragRef.current.startX
      const dy = ev.clientY - dragRef.current.startY
      const vw = window.innerWidth
      const vh = window.innerHeight

      const nextX = Math.max(-win.size.width + 120, Math.min(vw - 120, dragRef.current.origX + dx))
      const nextY = Math.max(MENUBAR_HEIGHT, Math.min(vh - 60, dragRef.current.origY + dy))

      updateWindowPosition(win.id, { x: nextX, y: nextY })

      if (ev.clientX <= 18) currentSnap = 'left'
      else if (ev.clientX >= vw - 18) currentSnap = 'right'
      else if (ev.clientY <= MENUBAR_HEIGHT + 10) currentSnap = 'top'
      else currentSnap = null

      setSnapPreview(currentSnap)
    }

    const onUp = () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
      if (currentSnap) {
        snapWindow(win.id, currentSnap)
      }
      setSnapPreview(null)
      dragRef.current = null
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  const handleResizeMouseDown = (dir: 'e' | 's' | 'se', e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    focusWindow(win.id)

    resizeRef.current = {
      dir,
      startX: e.clientX,
      startY: e.clientY,
      origW: win.size.width,
      origH: win.size.height,
    }

    const onMove = (ev: MouseEvent) => {
      if (!resizeRef.current) return
      const dx = ev.clientX - resizeRef.current.startX
      const dy = ev.clientY - resizeRef.current.startY
      const vw = window.innerWidth
      const vh = window.innerHeight

      let nextW = resizeRef.current.origW
      let nextH = resizeRef.current.origH

      if (resizeRef.current.dir === 'e' || resizeRef.current.dir === 'se') {
        nextW = Math.max(
          win.minSize.width,
          Math.min(vw - win.position.x - 10, resizeRef.current.origW + dx),
        )
      }
      if (resizeRef.current.dir === 's' || resizeRef.current.dir === 'se') {
        nextH = Math.max(
          win.minSize.height,
          Math.min(vh - win.position.y - DOCK_CLEARANCE, resizeRef.current.origH + dy),
        )
      }

      updateWindowSize(win.id, { width: nextW, height: nextH })
    }

    const onUp = () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
      resizeRef.current = null
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  const maximizedStyle = {
    left: 8,
    top: MENUBAR_HEIGHT + 6,
    width: 'calc(100vw - 16px)',
    height: `calc(100vh - ${MENUBAR_HEIGHT + DOCK_CLEARANCE + 8}px)`,
  }

  const normalStyle = {
    left: win.position.x,
    top: win.position.y,
    width: win.size.width,
    height: win.size.height,
  }

  return (
    <>
      {/* Snap Zone Ghost Preview */}
      {snapPreview && (
        <div
          className={cn(
            'pointer-events-none fixed z-[7999] rounded-2xl border border-sky-300/40 bg-sky-400/15 backdrop-blur-sm transition-all',
            snapPreview === 'left' && 'left-2.5 top-9 bottom-22 w-[calc(50vw-16px)]',
            snapPreview === 'right' && 'right-2.5 top-9 bottom-22 w-[calc(50vw-16px)]',
            snapPreview === 'top' && 'inset-x-2.5 top-9 bottom-22',
          )}
        />
      )}

      <motion.section
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 14 }}
        animate={
          win.isMinimized
            ? reducedMotion
              ? { opacity: 0, pointerEvents: 'none' as const }
              : { opacity: 0, scale: 0.72, y: 160, pointerEvents: 'none' as const }
            : { opacity: 1, scale: 1, y: 0, pointerEvents: 'auto' as const }
        }
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 10 }}
        transition={reducedMotion ? REDUCED_TRANSITION : WINDOW_SPRING}
        onMouseDown={() => focusWindow(win.id)}
        style={{
          ...(win.isMaximized ? maximizedStyle : normalStyle),
          zIndex: win.zIndex,
        }}
        role="dialog"
        aria-label={win.title}
        className={cn(
          'fixed flex flex-col overflow-hidden rounded-2xl transition-shadow',
          isFocused ? 'mac-window' : 'mac-window-unfocused opacity-95',
        )}
      >
        {/* Title Bar */}
        <div
          onMouseDown={handleTitleMouseDown}
          onDoubleClick={() => toggleMaximizeWindow(win.id)}
          className="flex h-10 shrink-0 items-center justify-between border-b border-white/10 bg-white/[0.04] px-3.5 select-none cursor-default"
        >
          {/* Traffic Light Buttons */}
          <div
            data-traffic-light
            onMouseEnter={() => setTrafficHover(true)}
            onMouseLeave={() => setTrafficHover(false)}
            className="flex items-center gap-2"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                closeWindow(win.id)
              }}
              aria-label={`Close ${win.title}`}
              className={cn(
                'flex h-3 w-3 items-center justify-center rounded-full text-[9px] font-bold text-black/75 transition focus:outline-none',
                isFocused ? 'bg-[#ff5f57] hover:bg-[#ff4b42]' : 'bg-white/25 hover:bg-[#ff5f57]',
              )}
            >
              {trafficHover ? '×' : ''}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                minimizeWindow(win.id)
              }}
              aria-label={`Minimize ${win.title}`}
              className={cn(
                'flex h-3 w-3 items-center justify-center rounded-full text-[9px] font-bold text-black/75 transition focus:outline-none',
                isFocused ? 'bg-[#febc2e] hover:bg-[#f5b01e]' : 'bg-white/25 hover:bg-[#febc2e]',
              )}
            >
              {trafficHover ? '−' : ''}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                toggleMaximizeWindow(win.id)
              }}
              aria-label={`Maximize ${win.title}`}
              className={cn(
                'flex h-3 w-3 items-center justify-center rounded-full text-[9px] font-bold text-black/75 transition focus:outline-none',
                isFocused ? 'bg-[#28c840] hover:bg-[#1fb636]' : 'bg-white/25 hover:bg-[#28c840]',
              )}
            >
              {trafficHover ? '+' : ''}
            </button>
          </div>

          {/* Window Title */}
          <div className="pointer-events-none truncate px-4 text-[13px] font-semibold tracking-tight text-slate-200">
            {win.title}
          </div>

          <div className="w-12" aria-hidden="true" />
        </div>

        {/* App Content */}
        <div className="relative flex-1 overflow-hidden select-text">{children}</div>

        {/* Resize Handles */}
        {canResize && (
          <>
            <div
              onMouseDown={(e) => handleResizeMouseDown('e', e)}
              className="absolute right-0 top-10 bottom-3 w-1.5 cursor-ew-resize"
              aria-hidden="true"
            />
            <div
              onMouseDown={(e) => handleResizeMouseDown('s', e)}
              className="absolute bottom-0 left-3 right-3 h-1.5 cursor-ns-resize"
              aria-hidden="true"
            />
            <div
              onMouseDown={(e) => handleResizeMouseDown('se', e)}
              className="absolute bottom-0 right-0 h-3.5 w-3.5 cursor-nwse-resize"
              aria-hidden="true"
            />
          </>
        )}
      </motion.section>
    </>
  )
}
