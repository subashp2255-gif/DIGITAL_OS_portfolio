import React, { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ExternalLink,
  GitBranch,
  Maximize2,
  Minimize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { GitHubIcon } from '../components/icons/BrandIcons'
import { ARCHITECTURES, type ArchNode } from '../data/architectures'
import { PROJECTS } from '../data/projects'
import { useOSStore } from '../store/useOSStore'
import { cn } from '../utils/cn'

const LAYER_COLORS: Record<ArchNode['layer'], string> = {
  'Input / UI': 'border-sky-400/50 bg-sky-500/15',
  'Core Pipeline': 'border-indigo-400/50 bg-indigo-500/15',
  'AI / Logic': 'border-violet-400/50 bg-violet-500/15',
  'Data / Output': 'border-emerald-400/50 bg-emerald-500/15',
}

type LabView = 'architecture' | 'workflow' | 'overview'

const ArchitectureApp: React.FC<{ payload?: Record<string, unknown> }> = ({ payload }) => {
  const [selectedProjId, setSelectedProjId] = useState<string>(
    (payload?.projectId as string) || ARCHITECTURES[0].projectId,
  )
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [view, setView] = useState<LabView>('architecture')
  const [zoom, setZoom] = useState(0.92)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [fullscreen, setFullscreen] = useState(false)
  const openApp = useOSStore((s) => s.openApp)

  useEffect(() => {
    if (payload?.projectId && typeof payload.projectId === 'string') {
      setSelectedProjId(payload.projectId)
      setSelectedNodeId(null)
    }
  }, [payload?.projectId])

  const arch =
    ARCHITECTURES.find((a) => a.projectId === selectedProjId) ?? ARCHITECTURES[0]
  const project = PROJECTS.find((p) => p.id === arch.projectId) ?? PROJECTS[0]
  const activeNode =
    arch.nodes.find((n) => n.id === selectedNodeId) ?? arch.nodes[0]

  const connectedIds = new Set<string>()
  if (activeNode) {
    connectedIds.add(activeNode.id)
    arch.edges.forEach((e) => {
      if (e.from === activeNode.id) connectedIds.add(e.to)
      if (e.to === activeNode.id) connectedIds.add(e.from)
    })
  }

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return
    const startX = e.clientX
    const startY = e.clientY
    const orig = { ...pan }
    const onMove = (ev: MouseEvent) => {
      setPan({ x: orig.x + (ev.clientX - startX), y: orig.y + (ev.clientY - startY) })
    }
    const onUp = () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  return (
    <div
      className={cn(
        'flex h-full flex-col text-slate-100',
        fullscreen && 'mac-window fixed inset-0 z-[9300]',
      )}
    >
      {/* Top Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {ARCHITECTURES.map((a) => (
            <button
              key={a.projectId}
              type="button"
              onClick={() => {
                setSelectedProjId(a.projectId)
                setSelectedNodeId(null)
              }}
              className={cn(
                'rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap transition',
                arch.projectId === a.projectId
                  ? 'bg-blue-600 text-white'
                  : 'bg-white/5 text-slate-300 hover:bg-white/12',
              )}
            >
              {a.projectName}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {/* Mode Switcher */}
          <div className="flex items-center rounded-lg border border-white/10 bg-white/5 p-0.5 text-[11px]">
            {(
              [
                { id: 'architecture', label: 'Architecture' },
                { id: 'workflow', label: 'Workflow' },
                { id: 'overview', label: 'Engineering' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setView(tab.id)}
                className={cn(
                  'rounded-md px-2.5 py-1 font-medium transition',
                  view === tab.id ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white',
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {view === 'architecture' && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.1).toFixed(2))))}
                className="rounded-lg bg-white/8 p-1.5 text-slate-300 hover:bg-white/15"
                aria-label="Zoom Out"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom(0.92)
                  setPan({ x: 0, y: 0 })
                }}
                className="rounded-lg bg-white/8 p-1.5 text-slate-300 hover:bg-white/15"
                aria-label="Reset View"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
                className="rounded-lg bg-white/8 p-1.5 text-slate-300 hover:bg-white/15"
                aria-label="Zoom In"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            aria-label={fullscreen ? 'Exit Fullscreen' : 'Fullscreen Engineering Lab'}
            className="rounded-lg bg-white/8 p-1.5 text-slate-300 hover:bg-white/15"
          >
            {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Body */}
      {view === 'architecture' && (
        <div className="flex flex-1 overflow-hidden">
          <div
            onMouseDown={handleCanvasMouseDown}
            className="mac-scroll relative flex-1 overflow-auto p-5 cursor-grab active:cursor-grabbing"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-300">{arch.summary}</p>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10.5px] font-medium text-sky-300">
                {arch.verifiedDetailLevel}
              </span>
            </div>

            <div
              style={{
                width: 900,
                height: 410,
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                transformOrigin: 'top left',
              }}
              className="relative rounded-2xl border border-white/10 bg-black/15 transition-transform duration-100"
            >
              <svg viewBox="0 0 900 410" className="pointer-events-none absolute inset-0 h-full w-full">
                {arch.edges.map((edge, idx) => {
                  const from = arch.nodes.find((n) => n.id === edge.from)
                  const to = arch.nodes.find((n) => n.id === edge.to)
                  if (!from || !to) return null
                  const x1 = from.x + 85
                  const y1 = from.y + 34
                  const x2 = to.x + 85
                  const y2 = to.y + 34
                  const highlighted =
                    activeNode && (edge.from === activeNode.id || edge.to === activeNode.id)
                  return (
                    <line
                      key={`${edge.from}-${edge.to}-${idx}`}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={highlighted ? '#38bdf8' : 'rgba(148,163,184,0.35)'}
                      strokeWidth={highlighted ? 2.4 : 1.6}
                      strokeDasharray={highlighted ? '6 4' : undefined}
                    />
                  )
                })}
              </svg>

              {arch.nodes.map((node) => {
                const selected = activeNode?.id === node.id
                const connected = connectedIds.has(node.id)
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedNodeId(node.id)}
                    style={{ left: node.x, top: node.y, width: 170 }}
                    className={cn(
                      'absolute rounded-xl border p-2.5 text-left backdrop-blur-md transition',
                      LAYER_COLORS[node.layer],
                      selected
                        ? 'ring-2 ring-sky-400 scale-105 shadow-xl'
                        : connected
                          ? 'opacity-100'
                          : 'opacity-65 hover:opacity-100',
                    )}
                  >
                    <div className="text-[9.5px] font-semibold tracking-wider text-slate-400 uppercase">
                      {node.layer}
                    </div>
                    <div className="mt-0.5 text-xs font-semibold text-white">{node.label}</div>
                    {node.tech && (
                      <div className="mt-1 truncate text-[10px] text-sky-300">{node.tech}</div>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <aside className="mac-scroll w-68 shrink-0 overflow-y-auto border-l border-white/10 bg-white/[0.02] p-4">
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold tracking-wider text-slate-400 uppercase">
              <GitBranch className="h-3.5 w-3.5 text-sky-400" />
              Component Inspector
            </div>
            {activeNode && (
              <div className="mt-3 space-y-3">
                <div>
                  <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] text-sky-300">
                    {activeNode.layer}
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-white">{activeNode.label}</h3>
                  <div className="text-[11px] text-slate-400">{activeNode.role}</div>
                </div>
                <p className="text-xs leading-relaxed text-slate-300">{activeNode.description}</p>
                {activeNode.tech && (
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-[11px]">
                    <div className="text-slate-400">Technology</div>
                    <div className="mt-0.5 font-medium text-white">{activeNode.tech}</div>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => openApp('projects', { projectId: arch.projectId })}
                  className="w-full rounded-lg bg-blue-600 py-1.5 text-xs font-medium text-white hover:bg-blue-500"
                >
                  Open {arch.projectName} Details
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {view === 'workflow' && (
        <div className="mac-scroll flex-1 overflow-y-auto p-6 space-y-4">
          <h2 className="text-sm font-semibold text-white">
            {arch.projectName} — Component Data Flow
          </h2>
          <div className="space-y-2.5">
            {arch.edges.map((edge, idx) => {
              const from = arch.nodes.find((n) => n.id === edge.from)
              const to = arch.nodes.find((n) => n.id === edge.to)
              if (!from || !to) return null
              return (
                <div
                  key={`${edge.from}-${edge.to}-${idx}`}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs"
                >
                  <span className="font-semibold text-white">{from.label}</span>
                  <span className="rounded-full bg-blue-600/20 px-2.5 py-0.5 text-[10.5px] text-sky-300">
                    {edge.label ?? 'Flows to'} →
                  </span>
                  <span className="font-semibold text-white">{to.label}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {view === 'overview' && (
        <div className="mac-scroll flex-1 overflow-y-auto p-6 space-y-5 text-xs">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h2 className="text-lg font-bold text-white">{project.name}</h2>
              <p className="text-slate-300">{project.tagline}</p>
            </div>
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                GitHub <ExternalLink className="h-3 w-3 opacity-70" />
              </a>
            )}
          </div>

          {project.isPrototype && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>{project.statusNote}</div>
            </div>
          )}

          <div>
            <h3 className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Overview &amp; Objectives
            </h3>
            <p className="mt-1.5 leading-relaxed text-slate-200">{project.summary}</p>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Verified Features
            </h3>
            <ul className="mt-1.5 space-y-1 text-slate-300">
              {project.features.map((f) => (
                <li key={f}>• {f}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Verified Technology Stack
            </h3>
            {project.techStack.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {project.techStack.map((t) => (
                  <span key={t} className="rounded-lg border border-white/12 bg-white/8 px-2.5 py-1 text-white">
                    {t}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-1.5 text-slate-400">
                {project.statusNote ?? 'Internal stack details will be added when published.'}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default ArchitectureApp
