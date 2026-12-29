import React from 'react'
import { CalendarDays, FolderKanban, GraduationCap } from 'lucide-react'
import { PROFILE } from '../data/profile'
import { PROJECTS } from '../data/projects'
import { useOSStore } from '../store/useOSStore'

const CalendarApp: React.FC = () => {
  const openApp = useOSStore((s) => s.openApp)

  return (
    <div className="mac-scroll h-full overflow-y-auto p-6 text-slate-100">
      <div className="flex items-center gap-3 border-b border-white/10 pb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
          <CalendarDays className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-base font-semibold text-white">Academic &amp; Engineering Timeline</h1>
          <p className="text-xs text-slate-400">
            Verified milestones for {PROFILE.name} (undated items shown without fabricated dates)
          </p>
        </div>
      </div>

      {/* Education Milestone */}
      <div className="mt-5">
        <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
          <GraduationCap className="h-4 w-4 text-sky-400" />
          Education
        </div>
        <div className="rounded-2xl border border-sky-400/25 bg-sky-500/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-white">{PROFILE.education.degree}</h2>
            <span className="rounded-full bg-sky-500/25 px-2.5 py-0.5 text-[11px] font-medium text-sky-200">
              Expected {PROFILE.education.expectedGraduation}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-300">{PROFILE.education.institution}</p>
          <p className="mt-2 text-xs text-emerald-300">
            CGPA: {PROFILE.education.cgpa}{' '}
            <span className="text-slate-400">({PROFILE.education.cgpaNote})</span>
          </p>
        </div>
      </div>

      {/* Projects Portfolio */}
      <div className="mt-6">
        <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
          <FolderKanban className="h-4 w-4 text-indigo-400" />
          Projects ({PROJECTS.length})
        </div>
        <div className="relative space-y-3 border-l border-white/15 pl-5">
          {PROJECTS.map((proj) => (
            <div
              key={proj.id}
              className="relative rounded-xl border border-white/10 bg-white/[0.03] p-3.5 transition hover:bg-white/[0.06]"
            >
              <span
                className="absolute -left-[25px] top-4 h-2.5 w-2.5 rounded-full border-2 border-[#161925] bg-indigo-400"
                aria-hidden="true"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-semibold text-white">{proj.name}</h3>
                  <p className="text-[11px] text-slate-400">{proj.tagline}</p>
                </div>
                <button
                  type="button"
                  onClick={() => openApp('projects', { projectId: proj.id })}
                  className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-medium text-sky-300 hover:bg-white/20"
                >
                  Inspect
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default CalendarApp
