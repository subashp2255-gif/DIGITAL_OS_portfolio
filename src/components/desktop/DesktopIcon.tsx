import React, { useRef } from 'react'
import { useOSStore } from '../../store/useOSStore'
import type { AppId } from '../../types/os'
import { cn } from '../../utils/cn'
import { AppIcon } from '../icons/AppIcon'

interface DesktopIconProps {
  appId: AppId
  label: string
  isSelected: boolean
  onSelect: () => void
  onOpen: () => void
  onContextMenu: (e: React.MouseEvent) => void
}

export const DesktopIcon: React.FC<DesktopIconProps> = ({
  appId,
  label,
  isSelected,
  onSelect,
  onOpen,
  onContextMenu,
}) => {
  const savedOffset = useOSStore((s) => s.iconPositions[appId])
  const setIconPosition = useOSStore((s) => s.setIconPosition)
  const movedRef = useRef(false)

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return
    e.stopPropagation()
    onSelect()
    const startX = e.clientX
    const startY = e.clientY
    const origX = savedOffset?.x ?? 0
    const origY = savedOffset?.y ?? 0
    movedRef.current = false

    const onMove = (ev: MouseEvent) => {
      const dx = ev.clientX - startX
      const dy = ev.clientY - startY
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        movedRef.current = true
      }
      if (movedRef.current) {
        setIconPosition(appId, { x: origX + dx, y: origY + dy })
      }
    }

    const onUp = () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  return (
    <button
      type="button"
      onMouseDown={handleMouseDown}
      onClick={(e) => {
        e.stopPropagation()
        onSelect()
      }}
      onDoubleClick={(e) => {
        e.stopPropagation()
        onOpen()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpen()
        }
      }}
      onContextMenu={(e) => {
        e.preventDefault()
        e.stopPropagation()
        onSelect()
        onContextMenu(e)
      }}
      style={
        savedOffset
          ? { transform: `translate3d(${savedOffset.x}px, ${savedOffset.y}px, 0)` }
          : undefined
      }
      className={cn(
        'group flex w-[88px] flex-col items-center gap-1.5 rounded-xl p-2 text-center transition-[background-color,box-shadow] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400',
        isSelected
          ? 'bg-white/16 ring-1 ring-white/30 backdrop-blur-md shadow-lg'
          : 'hover:bg-white/10',
      )}
      aria-label={`Open ${label}`}
    >
      <div className="transition-transform duration-150 group-hover:scale-105 group-active:scale-95">
        <AppIcon appId={appId} size={52} />
      </div>
      <span
        className={cn(
          'max-w-full truncate rounded-md px-1.5 py-0.5 text-[11px] font-medium leading-tight text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]',
          isSelected && 'bg-blue-600/90',
        )}
      >
        {label}
      </span>
    </button>
  )
}
