import React, { useEffect, useState } from 'react'
import { Copy, Download, Eye, Pencil, Pin, Plus, Search, StickyNote, Trash2 } from 'lucide-react'
import { osDialog } from '../components/ui/DialogProvider'
import { useOSStore } from '../store/useOSStore'
import type { JournalNote } from '../types/os'
import { cn } from '../utils/cn'

const CATEGORIES: Array<'All Notes' | JournalNote['category']> = [
  'All Notes',
  'Programming Notes',
  'AI & Machine Learning',
  'Full-Stack Development',
  'Project Development',
  'Debugging Stories',
  'Technical Decisions',
  'Learning Reflections',
  'Ideas & Experiments',
]

const NotesApp: React.FC<{ payload?: Record<string, unknown> }> = ({ payload }) => {
  const journalNotes = useOSStore((s) => s.journalNotes)
  const activeWindowId = useOSStore((s) => s.activeWindowId)
  const addJournalNote = useOSStore((s) => s.addJournalNote)
  const updateJournalNote = useOSStore((s) => s.updateJournalNote)
  const deleteJournalNote = useOSStore((s) => s.deleteJournalNote)
  const openApp = useOSStore((s) => s.openApp)

  const [category, setCategory] = useState<'All Notes' | JournalNote['category']>('All Notes')
  const [search, setSearch] = useState('')
  const [previewMode, setPreviewMode] = useState(false)
  const [activeId, setActiveId] = useState<string>(
    (payload?.noteId as string) || journalNotes[0]?.id || '',
  )

  const filtered = journalNotes
    .filter((n) => (category === 'All Notes' ? true : n.category === category))
    .filter(
      (n) =>
        !search.trim() ||
        n.title.toLowerCase().includes(search.toLowerCase()) ||
        n.content.toLowerCase().includes(search.toLowerCase()) ||
        n.tags.some((t) => t.toLowerCase().includes(search.toLowerCase())),
    )
    .sort((a, b) => Number(b.pinned) - Number(a.pinned))

  const activeNote =
    journalNotes.find((n) => n.id === activeId) ?? filtered[0] ?? journalNotes[0]

  const handleNewNote = () => {
    const id = addJournalNote({
      title: 'Untitled Entry',
      category: category === 'All Notes' ? 'Programming Notes' : category,
      content: '',
      tags: ['Local Note'],
      pinned: false,
    })
    setActiveId(id)
    setPreviewMode(false)
  }

  // Cmd/Ctrl + N creates a new note when Developer Journal is active
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'n' && activeWindowId === 'notes') {
        e.preventDefault()
        handleNewNote()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const handleDuplicate = () => {
    if (!activeNote) return
    const id = addJournalNote({
      title: `${activeNote.title} (Copy)`,
      category: activeNote.category,
      content: activeNote.content,
      tags: activeNote.tags,
      pinned: false,
      projectId: activeNote.projectId,
    })
    setActiveId(id)
    osDialog.toast({ title: 'Note Duplicated', tone: 'success' })
  }

  const handleExport = () => {
    if (!activeNote) return
    const blob = new Blob([`# ${activeNote.title}\n\n${activeNote.content}`], {
      type: 'text/markdown;charset=utf-8',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${activeNote.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'note'}.md`
    a.click()
    URL.revokeObjectURL(url)
    osDialog.toast({ title: 'Exported Markdown', message: a.download, tone: 'success' })
  }

  return (
    <div className="flex h-full text-slate-100">
      {/* Sidebar Folders */}
      <aside className="mac-scroll w-48 shrink-0 overflow-y-auto border-r border-white/10 bg-white/[0.03] p-2.5 flex flex-col">
        <div className="mb-2 flex items-center justify-between px-1.5">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-white">
            <StickyNote className="h-3.5 w-3.5 text-amber-400" />
            Journal
          </span>
          <button
            type="button"
            onClick={handleNewNote}
            aria-label="Create Journal Note"
            title="New Note (Cmd/Ctrl + N)"
            className="rounded-lg bg-amber-500/20 p-1 text-amber-500 hover:bg-amber-500/30"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="space-y-0.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                'w-full truncate rounded-lg px-2.5 py-1.5 text-left text-[11px] transition',
                category === cat
                  ? 'bg-blue-600/85 font-medium text-white'
                  : 'text-slate-300 hover:bg-white/8',
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </aside>

      {/* Note List */}
      <div className="w-52 shrink-0 border-r border-white/10 flex flex-col">
        <div className="border-b border-white/10 p-2">
          <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2 py-1">
            <Search className="h-3 w-3 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes & tags…"
              className="w-full bg-transparent text-[11px] text-white placeholder-slate-400 focus:outline-none"
            />
          </div>
        </div>
        <div className="mac-scroll flex-1 space-y-1 overflow-y-auto p-2">
          {filtered.map((n) => (
            <div
              key={n.id}
              onClick={() => setActiveId(n.id)}
              className={cn(
                'group cursor-pointer rounded-xl p-2.5 transition',
                activeNote?.id === n.id
                  ? 'bg-amber-500/20 text-white'
                  : 'text-slate-300 hover:bg-white/8',
              )}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="truncate text-xs font-semibold">{n.title || 'Untitled'}</span>
                {n.pinned && <Pin className="h-3 w-3 text-amber-400 shrink-0" />}
              </div>
              <div className="mt-0.5 flex items-center justify-between text-[10px] text-slate-400">
                <span className="truncate">{n.category}</span>
                <span className="shrink-0">{n.updatedAt}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Editor / Markdown Preview */}
      <div className="flex flex-1 flex-col p-5 overflow-hidden">
        {activeNote ? (
          <>
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
              <input
                type="text"
                value={activeNote.title}
                onChange={(e) => updateJournalNote(activeNote.id, { title: e.target.value })}
                className="min-w-0 flex-1 bg-transparent text-base font-semibold text-white focus:outline-none"
                placeholder="Note Title"
              />
              <div className="flex items-center gap-1">
                {activeNote.projectId && (
                  <button
                    type="button"
                    onClick={() => openApp('projects', { projectId: activeNote.projectId })}
                    className="rounded-lg bg-white/10 px-2 py-1 text-[11px] text-sky-400 hover:bg-white/18"
                  >
                    Project
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewMode((p) => !p)}
                  title={previewMode ? 'Edit Markdown' : 'Preview Markdown'}
                  className="rounded-lg bg-white/8 p-1.5 text-slate-300 hover:text-white"
                >
                  {previewMode ? <Pencil className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={handleDuplicate}
                  title="Duplicate Note"
                  className="rounded-lg bg-white/8 p-1.5 text-slate-300 hover:text-white"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleExport}
                  title="Export Markdown (.md)"
                  className="rounded-lg bg-white/8 p-1.5 text-slate-300 hover:text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => updateJournalNote(activeNote.id, { pinned: !activeNote.pinned })}
                  aria-label="Pin Note"
                  className={cn(
                    'rounded-lg p-1.5 transition',
                    activeNote.pinned
                      ? 'bg-amber-500/25 text-amber-400'
                      : 'bg-white/8 text-slate-400 hover:text-white',
                  )}
                >
                  <Pin className="h-3.5 w-3.5" />
                </button>
                {journalNotes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => deleteJournalNote(activeNote.id)}
                    aria-label="Delete Note"
                    className="rounded-lg bg-white/8 p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-2 text-[10.5px] text-slate-400">
              <span>{activeNote.category}</span>
              <span>·</span>
              <span>Updated: {activeNote.updatedAt}</span>
              {activeNote.tags.map((t) => (
                <span key={t} className="rounded bg-white/8 px-1.5 py-0.5 text-slate-300">
                  #{t}
                </span>
              ))}
            </div>

            {previewMode ? (
              <div className="mac-scroll mt-3 flex-1 overflow-y-auto space-y-2 text-xs leading-relaxed text-slate-200">
                {activeNote.content.split('\n').map((line, i) => {
                  if (line.startsWith('# ')) {
                    return (
                      <h2 key={i} className="text-base font-bold text-white pt-1">
                        {line.slice(2)}
                      </h2>
                    )
                  }
                  if (line.startsWith('- [x] ')) {
                    return (
                      <div key={i} className="flex items-center gap-2 text-emerald-400">
                        <span>☑</span>
                        <span>{line.slice(6)}</span>
                      </div>
                    )
                  }
                  if (line.startsWith('- ')) {
                    return (
                      <div key={i} className="pl-2">
                        • {line.slice(2)}
                      </div>
                    )
                  }
                  if (line.startsWith('> ')) {
                    return (
                      <blockquote
                        key={i}
                        className="border-l-2 border-amber-400 pl-3 italic text-slate-300"
                      >
                        {line.slice(2)}
                      </blockquote>
                    )
                  }
                  return <p key={i}>{line || '\u00A0'}</p>
                })}
              </div>
            ) : (
              <textarea
                value={activeNote.content}
                onChange={(e) => updateJournalNote(activeNote.id, { content: e.target.value })}
                placeholder="Write Markdown notes (# heading, - [x] checklist, > quote)…"
                className="mac-scroll mt-3 flex-1 resize-none bg-transparent font-mono text-xs leading-relaxed text-slate-200 focus:outline-none"
              />
            )}
          </>
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">
            Select or create a journal note.
          </div>
        )}
      </div>
    </div>
  )
}

export default NotesApp
