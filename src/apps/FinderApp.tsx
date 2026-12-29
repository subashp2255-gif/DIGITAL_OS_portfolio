import React, { useState } from 'react'
import {
  BookOpen,
  Bot,
  ChevronLeft,
  ChevronRight,
  Columns,
  Cpu,
  Eye,
  FileText,
  Folder,
  FolderKanban,
  FolderPlus,
  GalleryHorizontal,
  GitBranch,
  HardDrive,
  Info,
  Layers,
  LayoutGrid,
  List,
  Pencil,
  Search,
  Trash2,
  User,
} from 'lucide-react'
import { AppIcon } from '../components/icons/AppIcon'
import { osDialog } from '../components/ui/DialogProvider'
import { Modal } from '../components/ui/Modal'
import { APPS } from '../data/apps'
import { PROFILE, isConfiguredValue } from '../data/profile'
import { PROJECTS } from '../data/projects'
import { SKILL_CATEGORIES, SKILLS } from '../data/skills'
import { useOSStore } from '../store/useOSStore'
import type { FinderTag } from '../types/os'
import { cn } from '../utils/cn'

const FINDER_TAGS: Array<{ name: FinderTag; color: string }> = [
  { name: 'Featured', color: 'bg-amber-400' },
  { name: 'AI', color: 'bg-violet-400' },
  { name: 'Full Stack', color: 'bg-sky-400' },
  { name: 'Research', color: 'bg-emerald-400' },
  { name: 'Completed', color: 'bg-green-500' },
  { name: 'In Progress', color: 'bg-blue-400' },
  { name: 'Important', color: 'bg-rose-400' },
]

type SmartFolderFilter = 'all' | 'ai' | 'fullstack' | 'featured'

type FinderSection =
  | 'profile'
  | 'projects'
  | 'skills'
  | 'documents'
  | 'applications'
  | 'journal'
  | 'ai-lab'

type FinderViewMode = 'grid' | 'list' | 'column' | 'gallery'

const SIDEBAR_ITEMS: Array<{
  id: FinderSection
  label: string
  icon: React.ComponentType<{ className?: string }>
}> = [
  { id: 'profile', label: 'Subash P', icon: User },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'skills', label: 'Skills', icon: Layers },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'applications', label: 'Applications', icon: Cpu },
  { id: 'journal', label: 'Developer Journal', icon: BookOpen },
  { id: 'ai-lab', label: 'AI Lab', icon: Bot },
]

const FinderApp: React.FC<{ payload?: Record<string, unknown> }> = ({ payload }) => {
  const initial = (payload?.section as FinderSection) || 'projects'
  const [history, setHistory] = useState<FinderSection[]>([initial])
  const [histIdx, setHistIdx] = useState(0)
  const section = history[histIdx]

  const [viewMode, setViewMode] = useState<FinderViewMode>('grid')
  const [sortAsc, setSortAsc] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedProjectId, setSelectedProjectId] = useState<string>(PROJECTS[0].id)
  const [activeTag, setActiveTag] = useState<FinderTag | null>(null)
  const [smartFilter, setSmartFilter] = useState<SmartFolderFilter>('all')
  const [infoModal, setInfoModal] = useState<{ title: string; kind: string; detail: string } | null>(
    null,
  )

  const openApp = useOSStore((s) => s.openApp)
  const setQuickLookItem = useOSStore((s) => s.setQuickLookItem)
  const virtualFolders = useOSStore((s) => s.virtualFolders)
  const addVirtualFolder = useOSStore((s) => s.addVirtualFolder)
  const renameVirtualFolder = useOSStore((s) => s.renameVirtualFolder)
  const deleteVirtualFolder = useOSStore((s) => s.deleteVirtualFolder)
  const journalNotes = useOSStore((s) => s.journalNotes)
  const projectTags = useOSStore((s) => s.projectTags)
  const toggleProjectTag = useOSStore((s) => s.toggleProjectTag)

  const navigate = (next: FinderSection) => {
    if (next === section) return
    const nextHist = [...history.slice(0, histIdx + 1), next]
    setHistory(nextHist)
    setHistIdx(nextHist.length - 1)
  }

  const handleNewFolder = async () => {
    const name = await osDialog.prompt({
      title: 'New Folder',
      label: 'Folder Name',
      placeholder: 'Untitled Folder',
      confirmLabel: 'Create',
      validate: (v) => (!v.trim() ? 'Folder name cannot be empty.' : null),
    })
    if (name) {
      addVirtualFolder(name)
      navigate('documents')
      osDialog.toast({ title: 'Folder Created', message: `"${name}" added to Documents.`, tone: 'success' })
    }
  }

  const handleRenameFolder = async (id: string, currentName: string) => {
    const next = await osDialog.prompt({
      title: 'Rename Folder',
      label: 'New Name',
      initialValue: currentName,
      confirmLabel: 'Rename',
      validate: (v) => (!v.trim() ? 'Name cannot be empty.' : null),
    })
    if (next && next !== currentName) {
      renameVirtualFolder(id, next)
      osDialog.toast({ title: 'Folder Renamed', message: `Renamed to "${next}".`, tone: 'info' })
    }
  }

  const handleDeleteFolder = async (id: string, name: string) => {
    const ok = await osDialog.confirm({
      title: 'Move to Trash?',
      message: `Remove "${name}" from Finder Documents?`,
      confirmLabel: 'Move to Trash',
      tone: 'destructive',
    })
    if (ok) {
      deleteVirtualFolder(id)
      osDialog.toast({ title: 'Moved to Trash', message: `"${name}" removed.`, tone: 'info' })
    }
  }

  const filteredProjects = [...PROJECTS]
    .filter((p) => {
      const tags = projectTags[p.id] ?? []
      if (activeTag && !tags.includes(activeTag)) return false
      if (smartFilter === 'ai' && !tags.includes('AI')) return false
      if (smartFilter === 'fullstack' && !tags.includes('Full Stack')) return false
      if (smartFilter === 'featured' && !tags.includes('Featured')) return false
      return (
        !search.trim() ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.tagline.toLowerCase().includes(search.toLowerCase())
      )
    })
    .sort((a, b) => (sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)))

  const selectedProject =
    PROJECTS.find((p) => p.id === selectedProjectId) ?? filteredProjects[0] ?? PROJECTS[0]

  const triggerQuickLookForProject = (projId: string) => {
    const navList = filteredProjects.map((p) => ({
      id: p.id,
      title: p.name,
      kind: 'Project' as const,
      subtitle: p.category,
      projectId: p.id,
      appId: 'projects' as const,
    }))
    const current = navList.find((n) => n.id === projId)
    if (!current) return
    setQuickLookItem({ ...current, navList })
  }

  return (
    <div
      className="flex h-full text-slate-100"
      onKeyDown={(e) => {
        if (
          e.code === 'Space' &&
          section === 'projects' &&
          !(e.target as HTMLElement).matches('input, textarea')
        ) {
          e.preventDefault()
          triggerQuickLookForProject(selectedProject.id)
        }
      }}
    >
      {/* Sidebar */}
      <aside className="mac-scroll w-48 shrink-0 overflow-y-auto border-r border-white/10 bg-white/[0.03] p-2.5">
        <div className="px-2 pb-1.5 text-[10.5px] font-semibold tracking-wider text-slate-400 uppercase">
          Favorites
        </div>
        <div className="space-y-0.5">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon
            const active = section === item.id && !activeTag && smartFilter === 'all'
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTag(null)
                  setSmartFilter('all')
                  navigate(item.id)
                }}
                className={cn(
                  'flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] transition',
                  active
                    ? 'bg-blue-600/85 font-medium text-white'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white',
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            )
          })}
        </div>

        <div className="mt-4 px-2 pb-1.5 text-[10.5px] font-semibold tracking-wider text-slate-400 uppercase">
          Smart Folders
        </div>
        <div className="space-y-0.5">
          {(
            [
              { id: 'all', label: 'All Projects' },
              { id: 'featured', label: 'Featured Projects' },
              { id: 'ai', label: 'AI Projects' },
              { id: 'fullstack', label: 'Full-Stack Projects' },
            ] as const
          ).map((sf) => (
            <button
              key={sf.id}
              type="button"
              onClick={() => {
                setActiveTag(null)
                setSmartFilter(sf.id)
                navigate('projects')
              }}
              className={cn(
                'flex w-full items-center gap-2 rounded-lg px-2.5 py-1 text-left text-[11.5px] transition',
                section === 'projects' && smartFilter === sf.id && !activeTag
                  ? 'bg-blue-600/75 font-medium text-white'
                  : 'text-slate-300 hover:bg-white/8',
              )}
            >
              <span className="h-2 w-2 rounded-sm bg-sky-400/80" />
              <span className="truncate">{sf.label}</span>
            </button>
          ))}
        </div>

        <div className="mt-4 px-2 pb-1.5 text-[10.5px] font-semibold tracking-wider text-slate-400 uppercase">
          Tags
        </div>
        <div className="space-y-0.5">
          {FINDER_TAGS.map((t) => (
            <button
              key={t.name}
              type="button"
              onClick={() => {
                setSmartFilter('all')
                setActiveTag(activeTag === t.name ? null : t.name)
                navigate('projects')
              }}
              className={cn(
                'flex w-full items-center gap-2 rounded-lg px-2.5 py-1 text-left text-[11.5px] transition',
                activeTag === t.name
                  ? 'bg-blue-600/75 font-medium text-white'
                  : 'text-slate-300 hover:bg-white/8',
              )}
            >
              <span className={cn('h-2.5 w-2.5 rounded-full shrink-0', t.color)} />
              <span className="truncate">{t.name}</span>
            </button>
          ))}
        </div>

        <div className="mt-5 px-2 pb-1.5 text-[10.5px] font-semibold tracking-wider text-slate-400 uppercase">
          Locations
        </div>
        <button
          type="button"
          onClick={() =>
            setInfoModal({
              title: 'Subash HD',
              kind: 'SUBASH OS Volume',
              detail: `${PROJECTS.length} verified projects, ${SKILLS.length} verified skills, ${journalNotes.length} journal entries, and ${virtualFolders.length} custom folders.`,
            })
          }
          className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-[12px] text-slate-300 transition hover:bg-white/8"
        >
          <span className="flex items-center gap-2">
            <HardDrive className="h-3.5 w-3.5 text-sky-400" />
            <span>Subash HD</span>
          </span>
          <Info className="h-3 w-3 opacity-60" />
        </button>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-white/10 px-3.5">
          <div className="flex items-center gap-1.5 text-xs text-slate-300 min-w-0">
            <button
              type="button"
              disabled={histIdx <= 0}
              onClick={() => setHistIdx((i) => Math.max(0, i - 1))}
              className="rounded p-1 hover:bg-white/10 disabled:opacity-30"
              aria-label="Back"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={histIdx >= history.length - 1}
              onClick={() => setHistIdx((i) => Math.min(history.length - 1, i + 1))}
              className="rounded p-1 hover:bg-white/10 disabled:opacity-30"
              aria-label="Forward"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <span className="hidden sm:inline text-slate-400">Subash HD</span>
            <ChevronRight className="hidden sm:inline h-3.5 w-3.5 text-slate-500" />
            <span className="truncate font-medium text-white capitalize">{section}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="hidden md:flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2 py-1">
              <Search className="h-3 w-3 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search…"
                className="w-24 bg-transparent text-[11px] text-white placeholder-slate-400 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleNewFolder}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px] text-slate-200 transition hover:bg-white/12"
              title="Create New Folder"
            >
              <FolderPlus className="h-3.5 w-3.5 text-sky-300" />
            </button>

            {section === 'projects' && (
              <>
                <button
                  type="button"
                  onClick={() => triggerQuickLookForProject(selectedProject.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px] text-slate-200 hover:bg-white/12"
                  title="Quick Look (Space)"
                >
                  <Eye className="h-3.5 w-3.5 text-sky-300" />
                </button>
                <button
                  type="button"
                  onClick={() => setSortAsc((s) => !s)}
                  className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px] text-slate-300 hover:bg-white/12"
                >
                  {sortAsc ? 'A–Z' : 'Z–A'}
                </button>
              </>
            )}

            {/* 4 View Modes: Icon, List, Column, Gallery */}
            <div className="flex items-center gap-0.5 rounded-lg border border-white/10 bg-white/5 p-0.5">
              {(
                [
                  { id: 'grid', icon: LayoutGrid, label: 'Icon View' },
                  { id: 'list', icon: List, label: 'List View' },
                  { id: 'column', icon: Columns, label: 'Column View' },
                  { id: 'gallery', icon: GalleryHorizontal, label: 'Gallery View' },
                ] as const
              ).map((vm) => {
                const VIcon = vm.icon
                return (
                  <button
                    key={vm.id}
                    type="button"
                    onClick={() => setViewMode(vm.id)}
                    aria-label={vm.label}
                    title={vm.label}
                    className={cn(
                      'rounded p-1 transition',
                      viewMode === vm.id
                        ? 'bg-white/15 text-white'
                        : 'text-slate-400 hover:text-white',
                    )}
                  >
                    <VIcon className="h-3.5 w-3.5" />
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="mac-scroll flex-1 overflow-y-auto p-5">
          {section === 'profile' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-white">{PROFILE.name}</h2>
                    <p className="text-xs text-sky-300">{PROFILE.role}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openApp('about')}
                    className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-500"
                  >
                    Open About This Mac
                  </button>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-300">{PROFILE.bio}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => navigate('projects')}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-left transition hover:bg-white/8"
                >
                  <Folder className="h-7 w-7 fill-sky-500/30 text-sky-400" />
                  <div>
                    <div className="text-xs font-medium text-white">Projects</div>
                    <div className="text-[11px] text-slate-400">{PROJECTS.length} items</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('skills')}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-left transition hover:bg-white/8"
                >
                  <Folder className="h-7 w-7 fill-teal-500/30 text-teal-400" />
                  <div>
                    <div className="text-xs font-medium text-white">Skills</div>
                    <div className="text-[11px] text-slate-400">{SKILLS.length} verified</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => openApp('resume')}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-left transition hover:bg-white/8"
                >
                  <FileText className="h-7 w-7 text-rose-400" />
                  <div>
                    <div className="text-xs font-medium text-white">Resume.pdf</div>
                    <div className="text-[11px] text-slate-400">Preview &amp; Export</div>
                  </div>
                </button>
              </div>
            </div>
          )}

          {section === 'projects' && (
            <>
              {/* Selected Project Tags Bar */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px]">
                <span className="font-medium text-slate-300">
                  Tags for <strong className="text-white">{selectedProject.name}</strong>:
                </span>
                <div className="flex flex-wrap gap-1">
                  {FINDER_TAGS.map((t) => {
                    const assigned = (projectTags[selectedProject.id] ?? []).includes(t.name)
                    return (
                      <button
                        key={t.name}
                        type="button"
                        onClick={() => toggleProjectTag(selectedProject.id, t.name)}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] transition',
                          assigned
                            ? 'bg-blue-600/85 text-white font-medium'
                            : 'bg-white/6 text-slate-400 hover:bg-white/12',
                        )}
                      >
                        <span className={cn('h-1.5 w-1.5 rounded-full', t.color)} />
                        {t.name}
                      </button>
                    )
                  })}
                </div>
              </div>

              {viewMode === 'grid' && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {filteredProjects.map((project) => {
                    const selected = selectedProject.id === project.id
                    return (
                      <button
                        key={project.id}
                        type="button"
                        onClick={() => setSelectedProjectId(project.id)}
                        onDoubleClick={() => openApp('projects', { projectId: project.id })}
                        className={cn(
                          'flex flex-col gap-2 rounded-xl border p-3.5 text-left transition',
                          selected
                            ? 'border-blue-500/60 bg-blue-600/15'
                            : 'border-white/10 bg-white/[0.03] hover:bg-white/10',
                        )}
                      >
                        <div className="flex items-center gap-2.5">
                          <Folder className="h-5 w-5 shrink-0 fill-indigo-500/30 text-indigo-400" />
                          <span className="truncate text-xs font-semibold text-white">
                            {project.name}
                          </span>
                        </div>
                        <span className="truncate text-[11px] text-slate-400">
                          {project.category}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}

              {viewMode === 'list' && (
                <div className="overflow-hidden rounded-xl border border-white/10">
                  <div className="grid grid-cols-12 border-b border-white/10 bg-white/[0.04] px-3 py-2 text-[10.5px] font-semibold text-slate-400 uppercase">
                    <span className="col-span-5">Name</span>
                    <span className="col-span-4">Category</span>
                    <span className="col-span-3 text-right">Actions</span>
                  </div>
                  {filteredProjects.map((project) => (
                    <div
                      key={project.id}
                      onClick={() => setSelectedProjectId(project.id)}
                      onDoubleClick={() => openApp('projects', { projectId: project.id })}
                      className={cn(
                        'grid cursor-pointer grid-cols-12 items-center px-3 py-2 text-xs transition',
                        selectedProject.id === project.id
                          ? 'bg-blue-600/20 text-white'
                          : 'text-slate-200 hover:bg-white/6',
                      )}
                    >
                      <span className="col-span-5 flex items-center gap-2 font-medium truncate">
                        <Folder className="h-4 w-4 text-indigo-400 shrink-0" />
                        {project.name}
                      </span>
                      <span className="col-span-4 text-[11px] text-slate-400 truncate">
                        {project.category}
                      </span>
                      <span className="col-span-3 flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            triggerQuickLookForProject(project.id)
                          }}
                          className="rounded bg-white/10 px-2 py-0.5 text-[10.5px] hover:bg-white/20"
                        >
                          Quick Look
                        </button>
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {viewMode === 'column' && (
                <div className="grid h-[340px] grid-cols-3 overflow-hidden rounded-xl border border-white/10">
                  <div className="mac-scroll overflow-y-auto border-r border-white/10 p-2 space-y-1">
                    {filteredProjects.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedProjectId(p.id)}
                        className={cn(
                          'flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs',
                          selectedProject.id === p.id
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-300 hover:bg-white/8',
                        )}
                      >
                        <span className="truncate">{p.name}</span>
                        <ChevronRight className="h-3.5 w-3.5 opacity-70" />
                      </button>
                    ))}
                  </div>
                  <div className="col-span-2 mac-scroll overflow-y-auto p-4 space-y-3">
                    <div className="text-sm font-semibold text-white">{selectedProject.name}</div>
                    <div className="text-[11px] text-sky-300">{selectedProject.tagline}</div>
                    <p className="text-xs leading-relaxed text-slate-300">
                      {selectedProject.summary}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => openApp('projects', { projectId: selectedProject.id })}
                        className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-500"
                      >
                        Open Full Details
                      </button>
                      <button
                        type="button"
                        onClick={() => openApp('architecture', { projectId: selectedProject.id })}
                        className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
                      >
                        <GitBranch className="h-3.5 w-3.5" /> Architecture
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {viewMode === 'gallery' && (
                <div className="flex flex-col gap-4">
                  <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <span className="text-[10.5px] font-medium text-sky-300">
                          {selectedProject.category}
                        </span>
                        <h3 className="mt-0.5 text-lg font-bold text-white">
                          {selectedProject.name}
                        </h3>
                        <p className="text-xs text-slate-400">{selectedProject.tagline}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => triggerQuickLookForProject(selectedProject.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-white/20"
                        >
                          <Eye className="h-3.5 w-3.5" /> Quick Look
                        </button>
                        <button
                          type="button"
                          onClick={() => openApp('architecture', { projectId: selectedProject.id })}
                          className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-500"
                        >
                          <GitBranch className="h-3.5 w-3.5" /> Architecture
                        </button>
                      </div>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-slate-300">
                      {selectedProject.summary}
                    </p>
                  </div>

                  {/* Thumbnail Strip */}
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {filteredProjects.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedProjectId(p.id)}
                        className={cn(
                          'shrink-0 rounded-xl border px-3 py-2 text-left text-xs transition',
                          selectedProject.id === p.id
                            ? 'border-blue-500 bg-blue-600/20 font-semibold text-white'
                            : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/10',
                        )}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {section === 'skills' && (
            <div className="space-y-3">
              {SKILL_CATEGORIES.map((cat) => {
                const items = SKILLS.filter((s) => s.category === cat)
                return (
                  <div
                    key={cat}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-3"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-white">{cat}</span>
                      <button
                        type="button"
                        onClick={() => openApp('skills', { category: cat })}
                        className="text-[11px] text-sky-400 hover:underline"
                      >
                        Open Skill Tree →
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {items.map((sk) => (
                        <span
                          key={sk.id}
                          className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-slate-200"
                        >
                          {sk.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {section === 'documents' && (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => openApp('resume')}
                className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-3 text-left hover:bg-white/8"
              >
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-rose-400" />
                  <div>
                    <div className="text-xs font-medium text-white">Subash_P_Resume.pdf</div>
                    <div className="text-[11px] text-slate-400">
                      {isConfiguredValue(PROFILE.links.resume)
                        ? 'External PDF configured'
                        : 'Structured preview ready (URL placeholder)'}
                    </div>
                  </div>
                </div>
                <span className="text-xs text-sky-400">Open</span>
              </button>

              <button
                type="button"
                onClick={() => openApp('about')}
                className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-3 text-left hover:bg-white/8"
              >
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-sky-400" />
                  <div>
                    <div className="text-xs font-medium text-white">Academic_Summary.md</div>
                    <div className="text-[11px] text-slate-400">
                      {PROFILE.education.degree} · CGPA {PROFILE.education.cgpa}
                    </div>
                  </div>
                </div>
                <span className="text-xs text-sky-400">Open</span>
              </button>

              {virtualFolders.map((vf) => (
                <div
                  key={vf.id}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-3"
                >
                  <div className="flex items-center gap-3">
                    <Folder className="h-5 w-5 fill-sky-500/30 text-sky-400" />
                    <div>
                      <div className="text-xs font-medium text-white">{vf.name}</div>
                      <div className="text-[11px] text-slate-400">Created {vf.createdAt}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setInfoModal({
                          title: vf.name,
                          kind: 'Finder Folder',
                          detail: `Created ${vf.createdAt} inside Subash HD / Documents.`,
                        })
                      }
                      aria-label={`Get Info for ${vf.name}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                    >
                      <Info className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRenameFolder(vf.id, vf.name)}
                      aria-label={`Rename ${vf.name}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteFolder(vf.id, vf.name)}
                      aria-label={`Delete ${vf.name}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {section === 'applications' && (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {APPS.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => openApp(app.id)}
                  className="flex flex-col items-center gap-2 rounded-xl p-3 transition hover:bg-white/10"
                >
                  <AppIcon appId={app.id} size={42} />
                  <span className="text-[11.5px] font-medium text-slate-200">{app.name}</span>
                </button>
              ))}
            </div>
          )}

          {section === 'journal' && (
            <div className="space-y-2.5">
              {journalNotes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => openApp('notes', { noteId: n.id })}
                  className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-3 text-left hover:bg-white/10"
                >
                  <div>
                    <div className="text-xs font-semibold text-white">{n.title}</div>
                    <div className="text-[11px] text-slate-400">{n.category}</div>
                  </div>
                  <span className="text-xs text-sky-400">Open</span>
                </button>
              ))}
            </div>
          )}

          {section === 'ai-lab' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => openApp('jarvis')}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-4 text-left hover:bg-white/10"
              >
                <AppIcon appId="jarvis" size={40} />
                <div>
                  <div className="text-xs font-semibold text-white">JARVIS AI Assistant</div>
                  <div className="text-[11px] text-slate-400">Voice, Text &amp; Text-to-Voice</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => openApp('architecture', { projectId: 'jarvis' })}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-4 text-left hover:bg-white/10"
              >
                <AppIcon appId="architecture" size={40} />
                <div>
                  <div className="text-xs font-semibold text-white">Architecture Lab</div>
                  <div className="text-[11px] text-slate-400">Interactive system diagrams</div>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={Boolean(infoModal)}
        onClose={() => setInfoModal(null)}
        title={infoModal?.title ?? 'Info'}
        subtitle={infoModal?.kind}
        icon={<Info className="h-4.5 w-4.5 text-sky-300" />}
        size="sm"
      >
        <p className="leading-relaxed text-slate-300">{infoModal?.detail}</p>
      </Modal>
    </div>
  )
}

export default FinderApp
