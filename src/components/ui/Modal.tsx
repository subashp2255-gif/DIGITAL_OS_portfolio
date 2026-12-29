import React, { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useOSStore } from '../../store/useOSStore'
import { cn } from '../../utils/cn'
import { DIALOG_SPRING, REDUCED_TRANSITION } from '../../utils/motionPresets'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  icon?: React.ReactNode
  size?: 'sm' | 'md' | 'lg'
  closeOnBackdrop?: boolean
  footer?: React.ReactNode
  children: React.ReactNode
  zIndexClass?: string
}

const SIZE_CLASSES: Record<NonNullable<ModalProps['size']>, string> = {
  sm: 'max-w-[380px]',
  md: 'max-w-[480px]',
  lg: 'max-w-[620px]',
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  icon,
  size = 'md',
  closeOnBackdrop = true,
  footer,
  children,
  zIndexClass = 'z-[9500]',
}) => {
  const reducedMotion = useOSStore((s) => s.reducedMotion)
  const prevFocusRef = useRef<HTMLElement | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) {
      prevFocusRef.current = document.activeElement as HTMLElement | null
      setTimeout(() => panelRef.current?.focus(), 10)
    } else if (prevFocusRef.current) {
      prevFocusRef.current.focus()
      prevFocusRef.current = null
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.1 : 0.18 }}
          onMouseDown={() => {
            if (closeOnBackdrop) onClose()
          }}
          className={cn(
            'fixed inset-0 flex items-end sm:items-center justify-center bg-black/45 p-3 sm:p-4 backdrop-blur-[3px]',
            zIndexClass,
          )}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 8 }}
            transition={reducedMotion ? REDUCED_TRANSITION : DIALOG_SPRING}
            onMouseDown={(e) => e.stopPropagation()}
            className={cn(
              'mac-dialog w-full overflow-hidden border border-white/15 text-slate-100 focus:outline-none',
              SIZE_CLASSES[size],
            )}
          >
            {/* macOS Modal Title Bar */}
            <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-4 py-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {icon && <div className="shrink-0">{icon}</div>}
                <div className="min-w-0">
                  <h2 className="truncate text-[13.5px] font-semibold text-white">{title}</h2>
                  {subtitle && (
                    <p className="truncate text-[11px] text-slate-400">{subtitle}</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={`Close ${title}`}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/8 text-slate-300 transition hover:bg-white/18 hover:text-white active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Body */}
            <div className="mac-scroll max-h-[68vh] overflow-y-auto px-5 py-4 text-xs">
              {children}
            </div>

            {/* Footer */}
            {footer && (
              <div className="flex items-center justify-end gap-2 border-t border-white/10 bg-white/[0.03] px-4 py-3">
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
