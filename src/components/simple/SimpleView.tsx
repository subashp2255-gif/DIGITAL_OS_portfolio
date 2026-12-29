import React from 'react'
import {
  AlertTriangle,
  ExternalLink,
  FileText,
  GraduationCap,
  Mail,
  Monitor,
} from 'lucide-react'
import { GitHubIcon, LinkedInIcon } from '../icons/BrandIcons'
import { PROFILE, isConfiguredValue } from '../../data/profile'
import { PROJECTS } from '../../data/projects'
import { SKILL_CATEGORIES, SKILLS } from '../../data/skills'
import { useOSStore } from '../../store/useOSStore'

export const SimpleView: React.FC = () => {
  const setSimpleView = useOSStore((s) => s.setSimpleView)
  const openApp = useOSStore((s) => s.openApp)

  const hasEmail = isConfiguredValue(PROFILE.links.email)
  const hasLinkedIn = isConfiguredValue(PROFILE.links.linkedin)
  const hasResume = isConfiguredValue(PROFILE.links.resume)

  return (
    <div className="min-h-screen bg-[#090d1a] text-slate-100">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090d1a]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="font-semibold tracking-tight text-white">{PROFILE.name}</span>
            <span className="hidden sm:inline text-xs text-slate-400">· Simple View</span>
          </div>
          <div className="flex items-center gap-2.5">
            <a
              href={PROFILE.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-white/8 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/15"
            >
              GitHub
            </a>
            <button
              type="button"
              onClick={() => {
                setSimpleView(false)
                openApp('resume')
              }}
              className="rounded-lg bg-white/8 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/15"
            >
              Resume
            </button>
            <button
              type="button"
              onClick={() => setSimpleView(false)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <Monitor className="h-3.5 w-3.5" />
              SUBASH OS Desktop
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-14 px-5 py-12">
        {/* Hero */}
        <section className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-1 text-xs text-sky-300">
            <GraduationCap className="h-3.5 w-3.5" />
            {PROFILE.education.degree} · {PROFILE.education.institution}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {PROFILE.name}
          </h1>
          <p className="text-base font-medium text-sky-300">{PROFILE.role}</p>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-300">{PROFILE.bio}</p>

          <div className="flex flex-wrap gap-3 pt-1 text-xs text-slate-300">
            <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5">
              Expected Graduation: <strong className="text-white">{PROFILE.education.expectedGraduation}</strong>
            </span>
            <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5">
              CGPA: <strong className="text-emerald-300">{PROFILE.education.cgpa}</strong>{' '}
              <span className="text-slate-400">({PROFILE.education.cgpaNote})</span>
            </span>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <a
              href={PROFILE.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <GitHubIcon className="h-4 w-4" />
              GitHub
              <ExternalLink className="h-3 w-3 opacity-70" />
            </a>
            {hasResume ? (
              <a
                href={PROFILE.links.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                <FileText className="h-4 w-4" />
                View Resume PDF
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSimpleView(false)
                  openApp('resume')
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                <FileText className="h-4 w-4" />
                Open Resume Preview
              </button>
            )}
            {hasEmail ? (
              <a
                href={`mailto:${PROFILE.links.email}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
              >
                <Mail className="h-4 w-4" />
                {PROFILE.links.email}
              </a>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs text-slate-400">
                <Mail className="h-4 w-4" />
                Email: Configure in src/data/profile.ts
              </span>
            )}
            {hasLinkedIn ? (
              <a
                href={PROFILE.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
              >
                <LinkedInIcon className="h-4 w-4" />
                LinkedIn
              </a>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs text-slate-400">
                <LinkedInIcon className="h-4 w-4" />
                LinkedIn: Configure in src/data/profile.ts
              </span>
            )}
          </div>
        </section>

        {/* Projects */}
        <section className="space-y-5">
          <h2 className="text-xl font-bold text-white">Projects</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {PROJECTS.map((proj) => (
              <article
                key={proj.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-sky-300">{proj.category}</span>
                    {proj.isPrototype && (
                      <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-medium text-amber-200">
                        <AlertTriangle className="h-3 w-3" /> Prototype
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 text-base font-semibold text-white">{proj.name}</h3>
                  <p className="text-xs text-slate-400">{proj.tagline}</p>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{proj.summary}</p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {proj.techStack.map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10.5px] text-slate-200"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  {proj.githubUrl && (
                    <a
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 hover:underline"
                    >
                      GitHub <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Skills */}
        <section className="space-y-5">
          <h2 className="text-xl font-bold text-white">Verified Skills</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SKILL_CATEGORIES.map((cat) => (
              <div
                key={cat}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
              >
                <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  {cat}
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {SKILLS.filter((s) => s.category === cat).map((s) => (
                    <span
                      key={s.id}
                      className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-200"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
