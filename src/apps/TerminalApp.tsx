import React, { useEffect, useRef, useState } from 'react'
import { APPS } from '../data/apps'
import { PROFILE, isConfiguredValue } from '../data/profile'
import { PROJECTS } from '../data/projects'
import { SKILL_CATEGORIES, SKILLS } from '../data/skills'
import { WALLPAPERS } from '../data/wallpapers'
import { useOSStore } from '../store/useOSStore'
import type { AppId } from '../types/os'

interface LogEntry {
  id: number
  command?: string
  output: string
  isError?: boolean
}

const KNOWN_COMMANDS = [
  'help',
  'clear',
  'whoami',
  'date',
  'neofetch',
  'about',
  'education',
  'skills',
  'projects',
  'achievements',
  'resume',
  'contact',
  'open',
  'desktop',
  'workspaces',
  'theme',
  'wallpaper',
  'apps',
  'exit',
]

const PROJECT_ALIASES: Record<string, string> = {
  jarvis: 'jarvis',
  retinoscan: 'retinoscan',
  connect: 'connect',
  hacktrack: 'hacktrack',
  resolveloop: 'resolveloop',
  nagarakural: 'nagarakural',
  silvers: 'sri-bhagavathi-silvers',
}

const WELCOME_BANNER = `SUBASH OS Developer Terminal 2.0 (zsh simulation)
Type 'help' for commands or press Tab to autocomplete.`

const TerminalApp: React.FC = () => {
  const openApp = useOSStore((s) => s.openApp)
  const closeWindow = useOSStore((s) => s.closeWindow)
  const spaces = useOSStore((s) => s.spaces)
  const activeSpaceId = useOSStore((s) => s.activeSpaceId)
  const switchSpace = useOSStore((s) => s.switchSpace)
  const appearanceMode = useOSStore((s) => s.appearanceMode)
  const setAppearanceMode = useOSStore((s) => s.setAppearanceMode)
  const setWallpaperId = useOSStore((s) => s.setWallpaperId)

  const [history, setHistory] = useState<LogEntry[]>([{ id: 1, output: WELCOME_BANNER }])
  const [cmdHistory, setCmdHistory] = useState<string[]>([])
  const [histIdx, setHistIdx] = useState(-1)
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [history])

  const execute = (raw: string) => {
    const trimmed = raw.trim()
    if (!trimmed) return

    setCmdHistory((prev) => [trimmed, ...prev])
    setHistIdx(-1)

    const [cmd, ...args] = trimmed.split(/\s+/)
    const lower = cmd.toLowerCase()

    if (lower === 'clear') {
      setHistory([])
      return
    }
    if (lower === 'exit') {
      closeWindow('terminal')
      return
    }

    let output = ''
    let isError = false

    switch (lower) {
      case 'help':
        output = [
          'Basic:        help, clear, whoami, date, neofetch, exit',
          'Portfolio:    about, education, skills, projects, achievements, resume, contact',
          'Navigation:   open <app|project>  (e.g. open architecture, open retinoscan, open silvers)',
          'System:       desktop, workspaces, theme [light|dark], wallpaper [name], apps',
        ].join('\n')
        break

      case 'whoami':
        output = `${PROFILE.name} — ${PROFILE.role}`
        break

      case 'date':
        output = new Date().toString()
        break

      case 'about':
        output = `${PROFILE.bio}\n\nCareer Objective:\n${PROFILE.careerObjective}`
        break

      case 'education':
        output = [
          `Degree:      ${PROFILE.education.degree}`,
          `Institution: ${PROFILE.education.institution}`,
          `Graduation:  Expected ${PROFILE.education.expectedGraduation}`,
          `CGPA:        ${PROFILE.education.cgpa} (${PROFILE.education.cgpaNote})`,
        ].join('\n')
        break

      case 'projects':
        output = PROJECTS.map(
          (p, i) =>
            `${i + 1}. ${p.name} [${p.category}] — ${p.tagline}${
              p.techStack.length ? `\n   Stack: ${p.techStack.join(', ')}` : ''
            }`,
        ).join('\n')
        break

      case 'skills':
        output = SKILL_CATEGORIES.map((cat) => {
          const names = SKILLS.filter((s) => s.category === cat).map((s) => s.name)
          return `${cat.padEnd(13)} ${names.join(', ')}`
        }).join('\n')
        break

      case 'achievements':
        output = [
          `• Maintaining CGPA ${PROFILE.education.cgpa} in ${PROFILE.education.degree} at BIT (${PROFILE.education.cgpaNote})`,
          '• Built 7 software & AI projects including JARVIS, ResolveLoop, RETINOSCAN, and Sri Bhagavathi Silvers.',
        ].join('\n')
        break

      case 'resume':
        openApp('resume')
        output = isConfiguredValue(PROFILE.links.resume)
          ? `Opening Resume (${PROFILE.links.resume})…`
          : 'Opening Resume preview…'
        break

      case 'contact':
        openApp('mail')
        output = [
          `GitHub:   ${PROFILE.links.github}`,
          `Email:    ${isConfiguredValue(PROFILE.links.email) ? PROFILE.links.email : '[INSERT EMAIL] (not yet configured)'}`,
          `LinkedIn: ${isConfiguredValue(PROFILE.links.linkedin) ? PROFILE.links.linkedin : '[INSERT LINK] (not yet configured)'}`,
        ].join('\n')
        break

      case 'apps':
        output = APPS.map((a) => `${a.id.padEnd(14)} ${a.name} — ${a.subtitle}`).join('\n')
        break

      case 'desktop':
      case 'workspaces': {
        const arg = args.join(' ').toLowerCase()
        if (arg) {
          const target = spaces.find(
            (s) => s.name.toLowerCase().includes(arg) || s.id === arg,
          )
          if (target) {
            switchSpace(target.id)
            output = `Switched to ${target.name}.`
          } else {
            isError = true
            output = `Workspace '${arg}' not found.`
          }
        } else {
          output = spaces
            .map((s) => `${s.id === activeSpaceId ? '* ' : '  '}${s.name} (${s.id})`)
            .join('\n')
        }
        break
      }

      case 'theme': {
        const mode = args[0]?.toLowerCase()
        if (mode === 'light' || mode === 'dark') {
          setAppearanceMode(mode)
          output = `Switched appearance to ${mode === 'light' ? 'Light Glass' : 'Dark Glass'} Mode.`
        } else {
          output = `Current appearance: ${appearanceMode}. Usage: theme light | theme dark`
        }
        break
      }

      case 'wallpaper': {
        const q = args.join(' ').toLowerCase()
        if (!q) {
          output = WALLPAPERS.map((w) => `• ${w.id} (${w.name})`).join('\n')
        } else {
          const match = WALLPAPERS.find(
            (w) => w.id.includes(q) || w.name.toLowerCase().includes(q),
          )
          if (match) {
            setWallpaperId(match.id)
            output = `Wallpaper changed to ${match.name}.`
          } else {
            isError = true
            output = `Wallpaper '${q}' not found.`
          }
        }
        break
      }

      case 'neofetch':
        output = [
          `  subash@subash-os`,
          `  ----------------`,
          `  OS:         ${PROFILE.osName} 3.0`,
          `  Appearance: ${appearanceMode === 'light' ? 'Light Glass' : 'Dark Glass'}`,
          `  User:       ${PROFILE.name}`,
          `  Degree:     ${PROFILE.education.degree}`,
          `  Institute:  ${PROFILE.education.institution}`,
          `  Projects:   ${PROJECTS.length} verified`,
          `  Skills:     ${SKILLS.length} verified`,
        ].join('\n')
        break

      case 'open': {
        const target = args[0]?.toLowerCase()
        if (!target) {
          isError = true
          output = 'Usage: open <app|project>'
          break
        }
        if (PROJECT_ALIASES[target]) {
          const pid = PROJECT_ALIASES[target]
          if (target === 'jarvis') {
            openApp('jarvis')
            output = 'Launching JARVIS…'
          } else {
            openApp('projects', { projectId: pid })
            output = `Opening project '${pid}' in Projects…`
          }
          break
        }
        const found = APPS.find((a) => a.id === target || a.name.toLowerCase() === target)
        if (!found) {
          isError = true
          output = `open: '${target}' not found. Type 'apps' or 'projects' to list valid targets.`
        } else {
          openApp(found.id as AppId)
          output = `Launching ${found.name}…`
        }
        break
      }

      default: {
        isError = true
        const suggestion = KNOWN_COMMANDS.find((c) => c.startsWith(lower.slice(0, 2)))
        output = `zsh: command not found: ${cmd}.${
          suggestion ? ` Did you mean '${suggestion}'?` : " Type 'help' for commands."
        }`
      }
    }

    setHistory((prev) => [
      ...prev,
      { id: Date.now(), command: trimmed, output, isError },
    ])
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      execute(input)
      setInput('')
    } else if (e.key === 'Tab') {
      e.preventDefault()
      const parts = input.split(/\s+/)
      if (parts.length === 1) {
        const match = KNOWN_COMMANDS.find((c) => c.startsWith(parts[0].toLowerCase()))
        if (match) setInput(`${match} `)
      } else if (parts[0].toLowerCase() === 'open' && parts[1]) {
        const target = parts[1].toLowerCase()
        const candidates = [...APPS.map((a) => a.id), ...Object.keys(PROJECT_ALIASES)]
        const match = candidates.find((c) => c.startsWith(target))
        if (match) setInput(`open ${match}`)
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (cmdHistory.length > 0) {
        const nextIdx = Math.min(cmdHistory.length - 1, histIdx + 1)
        setHistIdx(nextIdx)
        setInput(cmdHistory[nextIdx])
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (histIdx > 0) {
        const nextIdx = histIdx - 1
        setHistIdx(nextIdx)
        setInput(cmdHistory[nextIdx])
      } else {
        setHistIdx(-1)
        setInput('')
      }
    }
  }

  return (
    <div
      data-keep-dark="true"
      onClick={() => inputRef.current?.focus()}
      className="mac-scroll h-full overflow-y-auto bg-[#0b0e14]/95 p-4 font-mono text-[12.5px] leading-relaxed text-slate-200 cursor-text"
    >
      {history.map((entry) => (
        <div key={entry.id} className="mb-3">
          {entry.command && (
            <div className="flex items-center gap-2">
              <span className="text-emerald-400">subash@os</span>
              <span className="text-sky-400">~ %</span>
              <span className="text-white">{entry.command}</span>
            </div>
          )}
          <pre
            className={`mt-1 whitespace-pre-wrap font-mono ${
              entry.isError ? 'text-rose-400' : 'text-slate-300'
            }`}
          >
            {entry.output}
          </pre>
        </div>
      ))}

      <div className="flex items-center gap-2">
        <span className="text-emerald-400 shrink-0">subash@os</span>
        <span className="text-sky-400 shrink-0">~ %</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          autoFocus
          spellCheck={false}
          aria-label="Terminal command input"
          className="w-full bg-transparent text-white focus:outline-none"
        />
      </div>
      <div ref={bottomRef} />
    </div>
  )
}

export default TerminalApp
