import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import { useOSStore } from '../../store/useOSStore'
import { cn } from '../../utils/cn'
import { MENU_TRANSITION, REDUCED_TRANSITION } from '../../utils/motionPresets'

export interface DropdownItem {
  label?: string
  icon?: React.ComponentType<{ className?: string }>
  shortcut?: string
  action?: () => void
  divider?: boolean
  disabled?: boolean
  destructive?: boolean
  children?: DropdownItem[]
}

interface DropdownMenuProps {
  items: DropdownItem[]
  onClose?: () => void
  className?: string
  style?: React.CSSProperties
}

export const DropdownMenu: React.FC<DropdownMenuProps> = ({
  items,
  onClose,
  className,
  style,
}) => {
  const reducedMotion = useOSStore((s) => s.reducedMotion)
  const [hoveredSubIdx, setHoveredSubIdx] = useState<number | null>(null)

  return (
    <motion.div
      role="menu"
      style={style}
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -4 }}
      animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -4 }}
      transition={reducedMotion ? REDUCED_TRANSITION : MENU_TRANSITION}
      className={cn(
        'mac-glass min-w-[215px] rounded-xl border border-white/16 p-1.5 shadow-2xl',
        className,
      )}
    >
      {items.map((item, idx) => {
        if (item.divider) {
          return <div key={`d-${idx}`} className="my-1 h-px bg-white/10" />
        }
        const Icon = item.icon
        const hasSub = Boolean(item.children && item.children.length > 0)

        return (
          <div
            key={`${item.label}-${idx}`}
            className="relative"
            onMouseEnter={() => setHoveredSubIdx(hasSub ? idx : null)}
            onMouseLeave={() => {
              if (hoveredSubIdx === idx) setHoveredSubIdx(null)
            }}
          >
            <button
              type="button"
              disabled={item.disabled}
              role="menuitem"
              onClick={() => {
                if (item.disabled || hasSub) return
                onClose?.()
                item.action?.()
              }}
              className={cn(
                'flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12.5px] transition focus:outline-none',
                item.disabled
                  ? 'cursor-not-allowed text-white/35'
                  : item.destructive
                    ? 'text-rose-300 hover:bg-rose-600 hover:text-white'
                    : 'text-slate-100 hover:bg-blue-600 hover:text-white',
              )}
            >
              <span className="flex items-center gap-2">
                {Icon && <Icon className="h-3.5 w-3.5 opacity-85 shrink-0" />}
                <span>{item.label}</span>
              </span>
              {hasSub ? (
                <ChevronRight className="ml-3 h-3.5 w-3.5 opacity-75" />
              ) : (
                item.shortcut && <span className="ml-4 text-[11px] opacity-65">{item.shortcut}</span>
              )}
            </button>

            {hasSub && hoveredSubIdx === idx && item.children && (
              <div className="absolute left-full top-0 pl-1 z-20">
                <DropdownMenu items={item.children} onClose={onClose} />
              </div>
            )}
          </div>
        )
      })}
    </motion.div>
  )
}
