import React from 'react'
import { Keyboard } from 'lucide-react'
import { useOSStore } from '../../store/useOSStore'
import { Modal } from '../ui/Modal'

const SHORTCUTS = [
  { keys: '⌘ / Ctrl + K', action: 'Open Spotlight Search' },
  { keys: '⌘ / Ctrl + Space', action: 'Open Launchpad' },
  { keys: 'F3 or Ctrl + ↑', action: 'Open Mission Control' },
  { keys: '⌘ / Ctrl + Shift + M', action: 'Toggle Stage Manager' },
  { keys: 'Space', action: 'Quick Look for selected item' },
  { keys: '⌘ / Ctrl + N', action: 'New Note (when Journal is active)' },
  { keys: '⌘ / Ctrl + R', action: 'Refresh GitHub (when Dashboard is active)' },
  { keys: 'Escape', action: 'Close active overlay or dialog' },
  { keys: '⌘ / Ctrl + 1..4', action: 'Switch between Virtual Desktops' },
  { keys: '⌘ / Ctrl + Shift + N', action: 'Create New Finder Folder' },
  { keys: '⌘ / Ctrl + ,', action: 'Open System Settings' },
  { keys: '⌘ / Ctrl + `', action: 'Cycle active windows in Space' },
  { keys: 'Alt + W', action: 'Close active window' },
]

export const KeyboardShortcutsModal: React.FC = () => {
  const open = useOSStore((s) => s.shortcutsOpen)
  const setOpen = useOSStore((s) => s.setShortcutsOpen)

  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      title="Keyboard Shortcuts"
      subtitle="SUBASH OS Workstation Navigation"
      icon={<Keyboard className="h-4.5 w-4.5 text-sky-400" />}
      size="md"
    >
      <div className="divide-y divide-white/10">
        {SHORTCUTS.map((s) => (
          <div key={s.keys} className="flex items-center justify-between py-2 text-xs">
            <span className="text-slate-200">{s.action}</span>
            <kbd className="rounded-lg border border-white/15 bg-white/10 px-2 py-0.5 font-mono text-[11px] text-sky-300">
              {s.keys}
            </kbd>
          </div>
        ))}
      </div>
    </Modal>
  )
}
