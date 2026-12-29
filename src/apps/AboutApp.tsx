import React from 'react'
import { ExternalLink, FileText, GraduationCap, Mail } from 'lucide-react'
import { GitHubIcon, LinkedInIcon } from '../components/icons/BrandIcons'
import { PROFILE, isConfiguredValue } from '../data/profile'
import { useOSStore } from '../store/useOSStore'

const AboutApp: React.FC = () => {
  const openApp = useOSStore((s) => s.openApp)
  const hasLinkedIn = isConfiguredValue(PROFILE.links.linkedin)
  const hasEmail = isConfiguredValue(PROFILE.links.email)

  return (
    <div className="mac-scroll flex h-full flex-col items-center overflow-y-auto px-6 py-6 text-slate-100">
      {/* OS Emblem */}
      <div className="flex h-20 w-20 items-center justify-center rounded-[22px] bg-gradient-to-br from-blue-500 via-indigo-600 to-violet-800 shadow-xl ring-1 ring-white/25">
        <svg viewBox="0 0 64 64" className="h-11 w-11" fill="none" aria-hidden="true">
          <path
            d="M41.5 22.5C41.5 18.9 37.5 16.5 32 16.5C26.5 16.5 22.5 19.1 22.5 23C22.5 27.1 26.7 28.8 32.5 30.2C38.4 31.6 42.5 33.4 42.5 38.5C42.5 43.3 37.9 46.5 31.8 46.5C25.5 46.5 21.5 43.4 21.5 39"
            stroke="white"
            strokeWidth="4.6"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <h1 className="mt-3.5 text-xl font-bold tracking-tight text-white">{PROFILE.name}</h1>
      <p className="mt-0.5 text-center text-xs font-medium text-sky-300">{PROFILE.role}</p>
      <p className="mt-1 text-[11px] text-slate-400">
        {PROFILE.osName} · {PROFILE.osVersion}
      </p>

      {/* Specs Table (macOS About This Mac style) */}
      <div className="mt-5 w-full space-y-2 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-xs">
        <div className="flex items-start justify-between gap-4 border-b border-white/8 pb-2">
          <span className="text-slate-400 shrink-0">Education</span>
          <span className="text-right font-medium text-white">{PROFILE.education.degree}</span>
        </div>
        <div className="flex items-start justify-between gap-4 border-b border-white/8 pb-2">
          <span className="text-slate-400 shrink-0">Institution</span>
          <span className="text-right font-medium text-white">{PROFILE.education.institution}</span>
        </div>
        <div className="flex items-center justify-between gap-4 border-b border-white/8 pb-2">
          <span className="text-slate-400">Expected Graduation</span>
          <span className="font-medium text-white">{PROFILE.education.expectedGraduation}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-400">CGPA</span>
          <div className="text-right">
            <span className="font-semibold text-emerald-300">{PROFILE.education.cgpa}</span>
            <div className="text-[10px] text-slate-400">{PROFILE.education.cgpaNote}</div>
          </div>
        </div>
      </div>

      {/* Bio & Career Objective */}
      <div className="mt-4 w-full space-y-2.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-xs leading-relaxed text-slate-300">
        <div>
          <div className="mb-1 flex items-center gap-1.5 font-semibold text-white">
            <GraduationCap className="h-3.5 w-3.5 text-sky-400" />
            Profile
          </div>
          <p>{PROFILE.bio}</p>
        </div>
        <div className="border-t border-white/8 pt-2.5">
          <div className="mb-1 font-semibold text-white">Career Objective</div>
          <p>{PROFILE.careerObjective}</p>
        </div>
      </div>

      {/* Quick Links */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <a
          href={PROFILE.links.github}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
        >
          <GitHubIcon className="h-3.5 w-3.5" />
          GitHub
          <ExternalLink className="h-3 w-3 opacity-70" />
        </a>

        <button
          type="button"
          onClick={() => openApp('resume')}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-500"
        >
          <FileText className="h-3.5 w-3.5" />
          Resume
        </button>

        <button
          type="button"
          onClick={() => openApp('mail')}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
        >
          <Mail className="h-3.5 w-3.5" />
          {hasEmail ? 'Email' : 'Contact'}
        </button>

        {hasLinkedIn ? (
          <a
            href={PROFILE.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
          >
            <LinkedInIcon className="h-3.5 w-3.5" />
            LinkedIn
          </a>
        ) : (
          <span
            title="LinkedIn URL placeholder in src/data/profile.ts"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-400"
          >
            <LinkedInIcon className="h-3.5 w-3.5" />
            LinkedIn (Not set)
          </span>
        )}
      </div>
    </div>
  )
}

export default AboutApp
