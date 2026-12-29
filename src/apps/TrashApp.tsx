import React, { useState } from 'react'
import { FileCode2, RotateCcw, Trash2 } from 'lucide-react'
import { osDialog } from '../components/ui/DialogProvider'
import { useOSStore } from '../store/useOSStore'
import { playOSSound } from '../utils/sound'

const DECORATIVE_ITEMS = [
  { name: 'final_portfolio_v2_FINAL.fig', size: '4.2 MB', note: 'Superseded by SUBASH OS' },
  { name: 'unused_gradients_draft.css', size: '18 KB', note: 'Too neon, replaced with macOS vibrancy' },
  { name: 'console_log_graveyard.ts', size: '6 KB', note: 'Cleaned before production build' },
  { name: 'node_modules_backup_old', size: '1.4 GB (virtually)', note: 'Decorative item' },
]

const TrashApp: React.FC = () => {
  const [emptied, setEmptied] = useState(false)
  const soundEnabled = useOSStore((s) => s.soundEnabled)

  const handleEmpty = async () => {
    const confirmed = await osDialog.confirm({
      title: 'Empty Trash?',
      message:
        'Are you sure you want to permanently clear these decorative developer artifacts? (No actual files are affected.)',
      confirmLabel: 'Empty Trash',
      cancelLabel: 'Cancel',
      tone: 'destructive',
    })
    if (!confirmed) return
    playOSSound('trash', soundEnabled)
    setEmptied(true)
    osDialog.toast({
      title: 'Trash Emptied',
      message: 'Decorative artifacts cleared.',
      tone: 'info',
    })
  }

  return (
    <div className="flex h-full flex-col text-slate-100">
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/10 bg-white/[0.04] px-4">
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <Trash2 className="h-4 w-4 text-slate-400" />
          <span>Trash (Decorative)</span>
        </div>
        {emptied ? (
          <button
            type="button"
            onClick={() => {
              setEmptied(false)
              osDialog.toast({ title: 'Items Restored', tone: 'success' })
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1 text-xs font-medium text-white transition hover:bg-white/20 active:scale-[0.97]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Put Back
          </button>
        ) : (
          <button
            type="button"
            onClick={handleEmpty}
            className="rounded-lg bg-white/10 px-3 py-1 text-xs font-medium text-white transition hover:bg-white/20 active:scale-[0.97]"
          >
            Empty Trash
          </button>
        )}
      </div>

      <div className="mac-scroll flex-1 overflow-y-auto p-5">
        {emptied ? (
          <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
            <Trash2 className="h-10 w-10 opacity-35" />
            <p className="mt-3 text-xs font-medium text-slate-300">Trash is empty.</p>
            <p className="mt-1 text-[11px]">No actual files were harmed.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {DECORATIVE_ITEMS.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-3"
              >
                <div className="flex items-center gap-3">
                  <FileCode2 className="h-5 w-5 text-slate-400" />
                  <div>
                    <div className="text-xs font-medium text-slate-200">{item.name}</div>
                    <div className="text-[11px] text-slate-400">{item.note}</div>
                  </div>
                </div>
                <span className="text-[11px] text-slate-500">{item.size}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default TrashApp
