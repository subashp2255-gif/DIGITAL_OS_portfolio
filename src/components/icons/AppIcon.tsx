import React from 'react'
import type { AppId } from '../../types/os'
import { cn } from '../../utils/cn'

interface AppIconProps {
  appId: AppId
  size?: number
  className?: string
}

const SQUIRCLE_BG: Record<AppId, string> = {
  finder: 'from-sky-300 via-blue-500 to-blue-700',
  about: 'from-slate-200 via-slate-300 to-slate-400',
  projects: 'from-sky-400 via-blue-500 to-indigo-700',
  skills: 'from-cyan-400 via-teal-500 to-emerald-600',
  resume: 'from-white via-slate-100 to-slate-200',
  jarvis: 'from-violet-400 via-purple-600 to-indigo-800',
  terminal: 'from-zinc-800 via-zinc-900 to-black',
  safari: 'from-sky-300 via-blue-500 to-blue-700',
  mail: 'from-sky-400 via-blue-500 to-indigo-600',
  calendar: 'from-white via-slate-50 to-slate-100',
  notes: 'from-white via-slate-50 to-slate-100',
  activity: 'from-slate-800 via-slate-900 to-black',
  architecture: 'from-indigo-500 via-blue-600 to-cyan-700',
  github: 'from-slate-700 via-slate-900 to-black',
  settings: 'from-slate-300 via-slate-400 to-slate-500',
  trash: 'from-slate-200 via-slate-300 to-slate-400',
}

export const LaunchpadIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 44,
  className,
}) => {
  const radius = Math.max(8, Math.round(size * 0.225))
  const colors = [
    '#38bdf8', '#60a5fa', '#818cf8',
    '#34d399', '#a78bfa', '#f472b6',
    '#fbbf24', '#fb923c', '#f87171',
  ]
  return (
    <div
      style={{ width: size, height: size, borderRadius: radius }}
      className={cn(
        'relative flex items-center justify-center bg-gradient-to-br from-white/95 via-slate-100 to-slate-200 shadow-[0_8px_18px_rgba(15,23,42,0.24),inset_0_1px_1px_rgba(255,255,255,0.9)] ring-1 ring-black/10 overflow-hidden shrink-0 select-none',
        className,
      )}
    >
      <div className="relative z-10 grid grid-cols-3 gap-[3px] p-2">
        {colors.map((c, i) => (
          <span
            key={i}
            style={{ backgroundColor: c, width: Math.max(4, size * 0.14), height: Math.max(4, size * 0.14) }}
            className="rounded-[2.5px] shadow-sm"
          />
        ))}
      </div>
    </div>
  )
}

export const AppIcon: React.FC<AppIconProps> = ({ appId, size = 48, className }) => {
  const radius = Math.max(8, Math.round(size * 0.225))
  const now = new Date()
  const monthLabel = now.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()
  const dayNumber = now.getDate()

  return (
    <div
      style={{ width: size, height: size, borderRadius: radius }}
      className={cn(
        'relative flex items-center justify-center bg-gradient-to-br shadow-[0_8px_20px_rgba(15,23,42,0.28),inset_0_1px_1px_rgba(255,255,255,0.48)] ring-1 ring-black/10 select-none overflow-hidden shrink-0',
        SQUIRCLE_BG[appId],
        className,
      )}
    >
      {/* Top specular highlight */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[44%] bg-gradient-to-b from-white/28 to-transparent"
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full items-center justify-center">
        {appId === 'finder' && (
          <svg viewBox="0 0 48 48" className="h-full w-full" fill="none">
            <path d="M0 0H26C22 14 21 26 25 48H0V0Z" fill="rgba(224,242,254,0.88)" />
            <circle cx="15.5" cy="18.5" r="2.2" fill="#1e3a8a" />
            <circle cx="32.5" cy="18.5" r="2.2" fill="#ffffff" />
            <path d="M24 17V27H20.5" stroke="#1e3a8a" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M14.5 31.5C17.5 35.5 30.5 35.5 33.5 31.5" stroke="#1e3a8a" strokeWidth="2.3" strokeLinecap="round" />
          </svg>
        )}

        {appId === 'about' && (
          <svg viewBox="0 0 48 48" className="h-[72%] w-[72%]" fill="none">
            <path
              d="M17 7V11M24 7V11M31 7V11M17 37V41M24 37V41M31 37V41M7 17H11M7 24H11M7 31H11M37 17H41M37 24H41M37 31H41"
              stroke="#475569"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <rect x="11" y="11" width="26" height="26" rx="5" fill="#1e293b" stroke="#64748b" strokeWidth="1.4" />
            <rect x="16" y="16" width="16" height="16" rx="3" fill="url(#chipCore2)" />
            <circle cx="24" cy="24" r="3" fill="#e0f2fe" />
            <defs>
              <linearGradient id="chipCore2" x1="16" y1="16" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                <stop stopColor="#38bdf8" />
                <stop offset="1" stopColor="#6366f1" />
              </linearGradient>
            </defs>
          </svg>
        )}

        {appId === 'projects' && (
          <svg viewBox="0 0 48 48" className="h-[70%] w-[70%] drop-shadow" fill="none">
            <rect x="11" y="10" width="26" height="14" rx="2.5" fill="rgba(255,255,255,0.9)" />
            <rect x="9" y="13" width="30" height="14" rx="2.5" fill="rgba(224,231,255,0.95)" />
            <path
              d="M6 18C6 16.3 7.3 15 9 15H18L21 18H39C40.7 18 42 19.3 42 21V35C42 36.7 40.7 38 39 38H9C7.3 38 6 36.7 6 35V18Z"
              fill="url(#projGrad2)"
              stroke="rgba(255,255,255,0.55)"
              strokeWidth="1.1"
            />
            <defs>
              <linearGradient id="projGrad2" x1="6" y1="15" x2="42" y2="38" gradientUnits="userSpaceOnUse">
                <stop stopColor="#93c5fd" />
                <stop offset="1" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
          </svg>
        )}

        {appId === 'skills' && (
          <svg viewBox="0 0 48 48" className="h-[70%] w-[70%] drop-shadow" fill="none">
            <path d="M24 9L39 17L24 25L9 17L24 9Z" fill="rgba(255,255,255,0.95)" />
            <path d="M9 24L24 32L39 24" stroke="rgba(255,255,255,0.88)" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M9 31L24 39L39 31" stroke="rgba(204,251,241,0.75)" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}

        {appId === 'resume' && (
          <svg viewBox="0 0 48 48" className="h-[76%] w-[76%]" fill="none">
            <rect x="11" y="7" width="26" height="34" rx="4" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.2" />
            <rect x="15" y="13" width="12" height="3" rx="1.5" fill="#ef4444" />
            <rect x="15" y="20" width="18" height="2.2" rx="1.1" fill="#64748b" />
            <rect x="15" y="25" width="18" height="2.2" rx="1.1" fill="#94a3b8" />
            <rect x="15" y="30" width="13" height="2.2" rx="1.1" fill="#94a3b8" />
          </svg>
        )}

        {appId === 'jarvis' && (
          <svg viewBox="0 0 48 48" className="h-[72%] w-[72%]" fill="none">
            <circle cx="24" cy="24" r="15" stroke="rgba(255,255,255,0.35)" strokeWidth="1.6" />
            <circle cx="24" cy="24" r="10.5" stroke="rgba(233,213,255,0.75)" strokeWidth="1.6" strokeDasharray="4 3" />
            <circle cx="24" cy="24" r="5.5" fill="#ffffff" />
            <path d="M24 6V10M24 38V42M6 24H10M38 24H42" stroke="rgba(255,255,255,0.7)" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        )}

        {appId === 'terminal' && (
          <svg viewBox="0 0 48 48" className="h-[72%] w-[72%]" fill="none">
            <rect x="7" y="10" width="34" height="28" rx="4.5" fill="#090d16" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
            <path d="M14 19L20 24L14 29" stroke="#34d399" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M23 29H33" stroke="#e2e8f0" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        )}

        {appId === 'safari' && (
          <svg viewBox="0 0 48 48" className="h-[78%] w-[78%] drop-shadow" fill="none">
            <circle cx="24" cy="24" r="17" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.85)" strokeWidth="1.5" />
            <circle cx="24" cy="24" r="14" stroke="rgba(255,255,255,0.4)" strokeWidth="1" strokeDasharray="2 3" />
            <path d="M31 17L26.5 26.5L17 31L21.5 21.5L31 17Z" fill="#ffffff" />
            <path d="M31 17L26.5 26.5L21.5 21.5L31 17Z" fill="#ef4444" />
            <circle cx="24" cy="24" r="1.8" fill="#1e293b" />
          </svg>
        )}

        {appId === 'mail' && (
          <svg viewBox="0 0 48 48" className="h-[70%] w-[70%] drop-shadow" fill="none">
            <rect x="7" y="12" width="34" height="24" rx="4" fill="#ffffff" />
            <path d="M8 14L24 26L40 14" stroke="#2563eb" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}

        {appId === 'calendar' && (
          <div className="flex h-full w-full flex-col overflow-hidden">
            <div className="flex h-[32%] w-full items-center justify-center bg-gradient-to-b from-rose-500 to-red-600 text-white">
              <span
                style={{ fontSize: Math.max(7, Math.round(size * 0.17)) }}
                className="font-bold tracking-wider leading-none"
              >
                {monthLabel}
              </span>
            </div>
            <div className="flex flex-1 items-center justify-center bg-white text-slate-900">
              <span
                style={{ fontSize: Math.max(12, Math.round(size * 0.42)) }}
                className="font-bold tracking-tight leading-none"
              >
                {dayNumber}
              </span>
            </div>
          </div>
        )}

        {appId === 'notes' && (
          <div className="flex h-full w-full flex-col overflow-hidden bg-white">
            <div className="h-[28%] w-full bg-gradient-to-b from-amber-400 to-amber-500" />
            <div className="flex-1 space-y-1.5 p-2">
              <div className="h-[2px] w-full rounded bg-slate-200" />
              <div className="h-[2px] w-4/5 rounded bg-slate-200" />
              <div className="h-[2px] w-3/5 rounded bg-slate-200" />
            </div>
          </div>
        )}

        {appId === 'activity' && (
          <svg viewBox="0 0 48 48" className="h-[74%] w-[74%]" fill="none">
            <rect x="6" y="10" width="36" height="28" rx="4" fill="#0f172a" stroke="#334155" strokeWidth="1.2" />
            <path
              d="M9 26H15L19 16L24 32L29 20L33 26H39"
              stroke="#34d399"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}

        {appId === 'architecture' && (
          <svg viewBox="0 0 48 48" className="h-[72%] w-[72%]" fill="none">
            <rect x="8" y="10" width="12" height="10" rx="2.5" fill="rgba(255,255,255,0.92)" />
            <rect x="28" y="10" width="12" height="10" rx="2.5" fill="rgba(255,255,255,0.85)" />
            <rect x="18" y="29" width="12" height="10" rx="2.5" fill="rgba(186,230,253,0.95)" />
            <path d="M20 15H28M14 20L24 29M34 20L24 29" stroke="rgba(255,255,255,0.85)" strokeWidth="2.1" strokeLinecap="round" />
          </svg>
        )}

        {appId === 'github' && (
          <svg viewBox="0 0 24 24" fill="white" className="h-[64%] w-[64%]">
            <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
          </svg>
        )}

        {appId === 'settings' && (
          <svg viewBox="0 0 48 48" className="h-[72%] w-[72%] drop-shadow" fill="none">
            <path
              d="M21 7H27L28.2 11.2C29.4 11.6 30.5 12.2 31.5 13L35.6 11.5L38.6 16.7L35.4 19.6C35.7 21 35.7 22.5 35.4 24L38.6 26.9L35.6 32.1L31.5 30.6C30.5 31.4 29.4 32 28.2 32.4L27 36.6H21L19.8 32.4C18.6 32 17.5 31.4 16.5 30.6L12.4 32.1L9.4 26.9L12.6 24C12.3 22.5 12.3 21 12.6 19.6L9.4 16.7L12.4 11.5L16.5 13C17.5 12.2 18.6 11.6 19.8 11.2L21 7Z"
              fill="#334155"
              stroke="rgba(255,255,255,0.65)"
              strokeWidth="1.2"
              transform="translate(0, 2)"
            />
            <circle cx="24" cy="23.8" r="5.5" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
          </svg>
        )}

        {appId === 'trash' && (
          <svg viewBox="0 0 48 48" className="h-[70%] w-[70%] drop-shadow" fill="none">
            <path d="M13 14H35L33 38C32.9 39.1 32 40 30.9 40H17.1C16 40 15.1 39.1 15 38L13 14Z" fill="rgba(255,255,255,0.65)" stroke="#64748b" strokeWidth="1.5" />
            <path d="M11 14H37" stroke="#475569" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M19 14V11C19 10.4 19.4 10 20 10H28C28.6 10 29 10.4 29 11V14" stroke="#475569" strokeWidth="1.6" />
            <path d="M20 20V34M24 20V34M28 20V34" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        )}
      </div>
    </div>
  )
}
