import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, CheckCircle2, HelpCircle, Info, X, XCircle } from 'lucide-react'
import { create } from 'zustand'
import { useOSStore } from '../../store/useOSStore'
import { cn } from '../../utils/cn'
import { DIALOG_SPRING, POPOVER_TRANSITION, REDUCED_TRANSITION } from '../../utils/motionPresets'

type DialogTone = 'info' | 'success' | 'warning' | 'error' | 'destructive'

interface ConfirmOptions {
  kind: 'confirm'
  id: number
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: DialogTone
  resolve: (val: boolean) => void
}

interface AlertOptions {
  kind: 'alert'
  id: number
  title: string
  message: string
  actionLabel?: string
  tone?: DialogTone
  resolve: () => void
}

interface PromptOptions {
  kind: 'prompt'
  id: number
  title: string
  label: string
  placeholder?: string
  initialValue?: string
  confirmLabel?: string
  validate?: (val: string) => string | null
  resolve: (val: string | null) => void
}

type ActiveDialog = ConfirmOptions | AlertOptions | PromptOptions

interface ToastItem {
  id: number
  title: string
  message?: string
  tone: DialogTone
}

interface DialogStore {
  stack: ActiveDialog[]
  toasts: ToastItem[]
  pushDialog: (dialog: ActiveDialog) => void
  popDialog: (id: number) => void
  pushToast: (toast: Omit<ToastItem, 'id'>) => void
  dismissToast: (id: number) => void
}

const useDialogStore = create<DialogStore>((set) => ({
  stack: [],
  toasts: [],
  pushDialog: (dialog) => set((s) => ({ stack: [...s.stack, dialog] })),
  popDialog: (id) => set((s) => ({ stack: s.stack.filter((d) => d.id !== id) })),
  pushToast: (toast) => {
    const id = Date.now() + Math.random()
    set((s) => ({ toasts: [...s.toasts.slice(-3), { ...toast, id }] }))
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }))
    }, 3400)
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

export const osDialog = {
  confirm: (opts: Omit<ConfirmOptions, 'kind' | 'id' | 'resolve'>): Promise<boolean> =>
    new Promise((resolve) => {
      useDialogStore.getState().pushDialog({
        ...opts,
        kind: 'confirm',
        id: Date.now() + Math.random(),
        resolve,
      })
    }),
  alert: (opts: Omit<AlertOptions, 'kind' | 'id' | 'resolve'>): Promise<void> =>
    new Promise((resolve) => {
      useDialogStore.getState().pushDialog({
        ...opts,
        kind: 'alert',
        id: Date.now() + Math.random(),
        resolve,
      })
    }),
  prompt: (opts: Omit<PromptOptions, 'kind' | 'id' | 'resolve'>): Promise<string | null> =>
    new Promise((resolve) => {
      useDialogStore.getState().pushDialog({
        ...opts,
        kind: 'prompt',
        id: Date.now() + Math.random(),
        resolve,
      })
    }),
  toast: (opts: Omit<ToastItem, 'id'>) => {
    useDialogStore.getState().pushToast(opts)
  },
}

const ToneIcon: React.FC<{ tone?: DialogTone }> = ({ tone = 'info' }) => {
  switch (tone) {
    case 'success':
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30">
          <CheckCircle2 className="h-5 w-5" />
        </div>
      )
    case 'warning':
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/30">
          <AlertTriangle className="h-5 w-5" />
        </div>
      )
    case 'error':
    case 'destructive':
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/30">
          <XCircle className="h-5 w-5" />
        </div>
      )
    default:
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/30">
          <Info className="h-5 w-5" />
        </div>
      )
  }
}

export const DialogHost: React.FC = () => {
  const stack = useDialogStore((s) => s.stack)
  const popDialog = useDialogStore((s) => s.popDialog)
  const toasts = useDialogStore((s) => s.toasts)
  const dismissToast = useDialogStore((s) => s.dismissToast)
  const reducedMotion = useOSStore((s) => s.reducedMotion)

  const topDialog = stack[stack.length - 1] ?? null

  return (
    <>
      {/* Stacked Dialogs */}
      <AnimatePresence>
        {topDialog && (
          <DialogItemView
            key={topDialog.id}
            dialog={topDialog}
            reducedMotion={reducedMotion}
            onClose={() => popDialog(topDialog.id)}
          />
        )}
      </AnimatePresence>

      {/* Notification Toasts */}
      <div
        className="pointer-events-none fixed right-3.5 top-10 z-[9700] flex w-80 max-w-[calc(100vw-24px)] flex-col gap-2"
        aria-live="polite"
      >
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 24, scale: 0.96 }}
              animate={reducedMotion ? { opacity: 1 } : { opacity: 1, x: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 20, scale: 0.96 }}
              transition={reducedMotion ? REDUCED_TRANSITION : POPOVER_TRANSITION}
              className="mac-glass pointer-events-auto flex items-start gap-2.5 rounded-2xl border border-white/16 p-3 text-slate-100 shadow-2xl"
            >
              <div className="mt-0.5 shrink-0">
                {t.tone === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : t.tone === 'warning' ? (
                  <AlertTriangle className="h-4 w-4 text-amber-400" />
                ) : t.tone === 'error' ? (
                  <XCircle className="h-4 w-4 text-rose-400" />
                ) : (
                  <Info className="h-4 w-4 text-sky-400" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-white">{t.title}</div>
                {t.message && <p className="mt-0.5 text-[11px] text-slate-300">{t.message}</p>}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                className="rounded p-0.5 text-slate-400 hover:bg-white/10 hover:text-white"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  )
}

const DialogItemView: React.FC<{
  dialog: ActiveDialog
  reducedMotion: boolean
  onClose: () => void
}> = ({ dialog, reducedMotion, onClose }) => {
  const [inputVal, setInputVal] = useState(
    dialog.kind === 'prompt' ? dialog.initialValue ?? '' : '',
  )
  const [validationErr, setValidationErr] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const prevFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    prevFocusRef.current = document.activeElement as HTMLElement | null
    if (dialog.kind === 'prompt') {
      setTimeout(() => {
        inputRef.current?.focus()
        inputRef.current?.select()
      }, 25)
    }
    return () => {
      prevFocusRef.current?.focus()
    }
  }, [dialog.kind])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        if (dialog.kind === 'confirm') dialog.resolve(false)
        else if (dialog.kind === 'prompt') dialog.resolve(null)
        else dialog.resolve()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dialog, onClose])

  const handlePromptSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (dialog.kind !== 'prompt') return
    if (dialog.validate) {
      const err = dialog.validate(inputVal)
      if (err) {
        setValidationErr(err)
        return
      }
    }
    dialog.resolve(inputVal.trim())
    onClose()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reducedMotion ? 0.1 : 0.16 }}
      className="fixed inset-0 z-[9600] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[3px]"
      role="alertdialog"
      aria-modal="true"
      aria-label={dialog.title}
    >
      <motion.div
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.93, y: 10 }}
        animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 6 }}
        transition={reducedMotion ? REDUCED_TRANSITION : DIALOG_SPRING}
        className="mac-dialog w-full max-w-[360px] overflow-hidden border border-white/16 p-5 text-slate-100"
      >
        {dialog.kind === 'prompt' ? (
          <form onSubmit={handlePromptSubmit}>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/20 text-sky-300 ring-1 ring-sky-400/25">
                <HelpCircle className="h-4.5 w-4.5" />
              </div>
              <h3 className="text-sm font-semibold text-white">{dialog.title}</h3>
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-[11.5px] font-medium text-slate-300">
                {dialog.label}
              </label>
              <input
                ref={inputRef}
                type="text"
                value={inputVal}
                onChange={(e) => {
                  setInputVal(e.target.value)
                  if (validationErr) setValidationErr(null)
                }}
                placeholder={dialog.placeholder}
                className={cn(
                  'w-full rounded-xl border bg-black/30 px-3 py-2 text-xs text-white placeholder-slate-500 transition focus:outline-none focus:ring-2',
                  validationErr
                    ? 'border-rose-400/70 focus:ring-rose-400/40'
                    : 'border-white/15 focus:border-blue-400 focus:ring-blue-500/35',
                )}
              />
              {validationErr && (
                <p className="mt-1.5 text-[11px] text-rose-300">{validationErr}</p>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  dialog.resolve(null)
                  onClose()
                }}
                className="rounded-xl bg-white/10 px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/18 active:scale-[0.98]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-500 active:scale-[0.98]"
              >
                {dialog.confirmLabel ?? 'Save'}
              </button>
            </div>
          </form>
        ) : (
          <div>
            <div className="flex items-start gap-3.5">
              <ToneIcon tone={dialog.tone} />
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-white">{dialog.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{dialog.message}</p>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              {dialog.kind === 'confirm' && (
                <button
                  type="button"
                  onClick={() => {
                    dialog.resolve(false)
                    onClose()
                  }}
                  className="rounded-xl bg-white/10 px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/18 active:scale-[0.98]"
                >
                  {dialog.cancelLabel ?? 'Cancel'}
                </button>
              )}
              <button
                type="button"
                autoFocus
                onClick={() => {
                  if (dialog.kind === 'confirm') dialog.resolve(true)
                  else dialog.resolve()
                  onClose()
                }}
                className={cn(
                  'rounded-xl px-4 py-1.5 text-xs font-semibold text-white transition active:scale-[0.98]',
                  dialog.tone === 'destructive'
                    ? 'bg-rose-600 hover:bg-rose-500'
                    : 'bg-blue-600 hover:bg-blue-500',
                )}
              >
                {dialog.kind === 'confirm'
                  ? dialog.confirmLabel ?? 'Confirm'
                  : dialog.actionLabel ?? 'OK'}
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}
