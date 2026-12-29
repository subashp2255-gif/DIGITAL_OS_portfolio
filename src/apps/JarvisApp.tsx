import React, { useState } from 'react'
import { Bot, Cpu, Info, MessageSquare, Mic, Send, Volume2 } from 'lucide-react'
import { Modal } from '../components/ui/Modal'
import { PROFILE } from '../data/profile'
import { PROJECTS } from '../data/projects'
import { SKILLS } from '../data/skills'
import { useOSStore } from '../store/useOSStore'
import { cn } from '../utils/cn'

type JarvisMode = 'Text Mode' | 'Voice Mode' | 'Text-to-Voice Mode'

interface ChatMessage {
  id: number
  sender: 'user' | 'jarvis'
  text: string
}

const JARVIS_API_URL = import.meta.env.VITE_JARVIS_API_URL as string | undefined

function getLocalAssistantReply(query: string): string {
  const q = query.toLowerCase()
  if (q.includes('education') || q.includes('bit') || q.includes('cgpa') || q.includes('college')) {
    return `${PROFILE.name} is pursuing ${PROFILE.education.degree} at ${PROFILE.education.institution} (Expected graduation: ${PROFILE.education.expectedGraduation}, CGPA: ${PROFILE.education.cgpa}).`
  }
  if (q.includes('skill') || q.includes('tech') || q.includes('stack')) {
    return `Verified skills include: ${SKILLS.map((s) => s.name).join(', ')}.`
  }
  if (q.includes('jarvis')) {
    const j = PROJECTS.find((p) => p.id === 'jarvis')!
    return `${j.name}: ${j.summary} Built with ${j.techStack.join(' and ')}.`
  }
  if (q.includes('project')) {
    return `Subash's portfolio includes ${PROJECTS.length} projects: ${PROJECTS.map((p) => p.name).join(', ')}. Open the Projects app for full details.`
  }
  if (q.includes('github') || q.includes('contact') || q.includes('link')) {
    return `GitHub: ${PROFILE.links.github}. Email and LinkedIn can be configured in src/data/profile.ts and accessed via the Mail app.`
  }
  return `I'm running in local portfolio assistant mode (no external API backend configured). Ask me about Subash's education, skills, JARVIS, or other projects!`
}

const JarvisApp: React.FC = () => {
  const reducedMotion = useOSStore((s) => s.reducedMotion)
  const [mode, setMode] = useState<JarvisMode>('Text Mode')
  const [infoOpen, setInfoOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: 'jarvis',
      text: `Hello! I'm JARVIS — Subash P's personal AI assistant project (Python & Pipecat). Ask me about Subash's education, verified skills, or projects.`,
    },
  ])

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = input.trim()
    if (!trimmed || loading) return

    const userMsg: ChatMessage = { id: Date.now(), sender: 'user', text: trimmed }
    setMessages((prev) => [...prev, userMsg])
    setInput('')

    if (JARVIS_API_URL) {
      setLoading(true)
      try {
        const res = await fetch(JARVIS_API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: trimmed, mode }),
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = (await res.json()) as { reply?: string }
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            sender: 'jarvis',
            text: data.reply || getLocalAssistantReply(trimmed),
          },
        ])
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            sender: 'jarvis',
            text: `Configured backend endpoint was unreachable; falling back to local portfolio info:\n${getLocalAssistantReply(trimmed)}`,
          },
        ])
      } finally {
        setLoading(false)
      }
      return
    }

    setMessages((prev) => [
      ...prev,
      { id: Date.now() + 1, sender: 'jarvis', text: getLocalAssistantReply(trimmed) },
    ])
  }

  return (
    <div className="flex h-full flex-col text-slate-100">
      {/* Header & Modes */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.04] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-700 shadow">
            <Bot className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="text-xs font-semibold text-white">JARVIS Assistant</div>
            <div className="text-[10.5px] text-slate-400">
              Python · Pipecat · {JARVIS_API_URL ? 'Backend Connected' : 'Local Portfolio Mode'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-black/25 p-1">
            {(
              [
                { id: 'Text Mode', icon: MessageSquare },
                { id: 'Voice Mode', icon: Mic },
                { id: 'Text-to-Voice Mode', icon: Volume2 },
              ] as const
            ).map((m) => {
              const Icon = m.icon
              const active = mode === m.id
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium transition',
                    active
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white',
                  )}
                >
                  <Icon className="h-3 w-3" />
                  <span className="hidden sm:inline">{m.id}</span>
                </button>
              )
            })}
          </div>
          <button
            type="button"
            onClick={() => setInfoOpen(true)}
            aria-label="JARVIS System Info"
            className="rounded-lg bg-white/8 p-1.5 text-slate-300 transition hover:bg-white/16 hover:text-white"
          >
            <Info className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Mode Info & Animated Waveform Banner */}
      <div className="flex items-center justify-between gap-3 border-b border-white/8 bg-violet-500/10 px-4 py-2 text-[11px] text-violet-200">
        <div className="flex items-center gap-2 min-w-0">
          <Cpu className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            <strong>{mode}:</strong>{' '}
            {mode === 'Text Mode' && 'Keyboard-driven conversation & portfolio Q&A.'}
            {mode === 'Voice Mode' &&
              'Pipecat pipeline: speech recognition, tool execution, memory & desktop automation.'}
            {mode === 'Text-to-Voice Mode' &&
              'Text input paired with text-to-speech synthesis in the Pipecat pipeline.'}
          </span>
        </div>

        {/* Animated Waveform */}
        <div className="flex h-5 items-center gap-[3px] shrink-0" aria-hidden="true">
          {[40, 85, 60, 100, 55, 90, 45].map((h, i) => (
            <span
              key={i}
              style={{
                height: mode === 'Text Mode' ? '28%' : `${h}%`,
                animationDelay: `${i * 90}ms`,
              }}
              className={cn(
                'w-[2.5px] rounded-full bg-violet-300/85 transition-all duration-300',
                mode !== 'Text Mode' && !reducedMotion && 'animate-pulse',
              )}
            />
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="mac-scroll flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              'flex',
              msg.sender === 'user' ? 'justify-end' : 'justify-start',
            )}
          >
            <div
              className={cn(
                'max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line',
                msg.sender === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'border border-white/10 bg-white/[0.06] text-slate-200',
              )}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="text-xs text-slate-400">JARVIS is thinking…</div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={sendMessage}
        className="flex items-center gap-2 border-t border-white/10 bg-white/[0.03] p-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about Subash's skills, BIT education, or JARVIS…"
          className="flex-1 rounded-xl border border-white/10 bg-black/25 px-3.5 py-2 text-xs text-white placeholder-slate-400 focus:border-violet-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-violet-500 disabled:opacity-45"
        >
          <Send className="h-3.5 w-3.5" />
          Send
        </button>
      </form>

      <Modal
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        title="JARVIS System & Voice Pipeline"
        subtitle="Python · Pipecat Architecture"
        icon={<Bot className="h-5 w-5 text-violet-300" />}
        size="sm"
      >
        <div className="space-y-3 text-slate-300 leading-relaxed">
          <p>
            JARVIS is a personal AI assistant supporting <strong>Voice Mode</strong>,{' '}
            <strong>Text Mode</strong>, and <strong>Text-to-Voice Mode</strong>.
          </p>
          <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-1.5 text-[11.5px]">
            <div className="flex justify-between">
              <span className="text-slate-400">Runtime Mode</span>
              <span className="font-medium text-white">
                {JARVIS_API_URL ? 'API Backend Connected' : 'Local Portfolio Mode'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Core Framework</span>
              <span className="font-medium text-white">Python + Pipecat</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Capabilities</span>
              <span className="font-medium text-white">STT, TTS, Tools, Memory</span>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default JarvisApp
