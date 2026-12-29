import React, { useCallback, useEffect, useState } from 'react'
import { Activity, AlertCircle, Cpu, ExternalLink, GitCommit, GitFork, RefreshCw, Star } from 'lucide-react'
import { GitHubIcon } from '../components/icons/BrandIcons'
import { APPS } from '../data/apps'
import { PROJECTS } from '../data/projects'
import { useOSStore } from '../store/useOSStore'

interface GitHubUser {
  login: string
  name: string | null
  avatar_url: string
  bio: string | null
  public_repos: number
  followers: number
  following: number
  html_url: string
}

interface GitHubRepo {
  id: number
  name: string
  description: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  html_url: string
  updated_at: string
}

interface GitHubEvent {
  id: string
  type: string
  repo: { name: string }
  created_at: string
}

interface CachedGitHubData {
  user: GitHubUser
  repos: GitHubRepo[]
  events: GitHubEvent[]
  fetchedAt: string
}

const CACHE_KEY = 'subash_os_github_cache_v2'
const USERNAME = 'subashp2255-gif'

const ActivityMonitorApp: React.FC = () => {
  const windows = useOSStore((s) => s.windows)
  const activeWindowId = useOSStore((s) => s.activeWindowId)
  const focusWindow = useOSStore((s) => s.focusWindow)
  const openApp = useOSStore((s) => s.openApp)

  const [data, setData] = useState<CachedGitHubData | null>(() => {
    try {
      const raw = localStorage.getItem(CACHE_KEY)
      return raw ? (JSON.parse(raw) as CachedGitHubData) : null
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchGitHub = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [userRes, reposRes, eventsRes] = await Promise.all([
        fetch(`https://api.github.com/users/${USERNAME}`),
        fetch(`https://api.github.com/users/${USERNAME}/repos?sort=updated&per_page=12`),
        fetch(`https://api.github.com/users/${USERNAME}/events/public?per_page=8`),
      ])

      if (!userRes.ok || !reposRes.ok) {
        throw new Error(
          userRes.status === 403 || reposRes.status === 403
            ? 'GitHub API rate limit reached.'
            : `GitHub API returned ${userRes.status}/${reposRes.status}.`,
        )
      }

      const user = (await userRes.json()) as GitHubUser
      const repos = (await reposRes.json()) as GitHubRepo[]
      const events = eventsRes.ok ? ((await eventsRes.json()) as GitHubEvent[]) : []
      const payload: CachedGitHubData = {
        user,
        repos,
        events,
        fetchedAt: new Date().toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
        }),
      }
      setData(payload)
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(payload))
      } catch {
        // ignore storage quota
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach GitHub public API.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!data) {
      fetchGitHub()
    }
  }, [data, fetchGitHub])

  // Cmd/Ctrl + R refreshes GitHub data when Activity / GitHub is active
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === 'r' &&
        (activeWindowId === 'activity' || activeWindowId === 'github')
      ) {
        e.preventDefault()
        fetchGitHub()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeWindowId, fetchGitHub])

  const openWindows = Object.values(windows).filter((w) => w.isOpen)

  const langCounts = (data?.repos ?? []).reduce<Record<string, number>>((acc, r) => {
    if (r.language) {
      acc[r.language] = (acc[r.language] || 0) + 1
    }
    return acc
  }, {})
  const langEntries = Object.entries(langCounts).sort((a, b) => b[1] - a[1])
  const totalWithLang = langEntries.reduce((sum, [, c]) => sum + c, 0)

  return (
    <div className="mac-scroll h-full overflow-y-auto p-5 text-slate-100 space-y-5">
      {/* Header with GitHub Avatar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          {data?.user.avatar_url ? (
            <img
              src={data.user.avatar_url}
              alt={data.user.login}
              className="h-11 w-11 rounded-full ring-2 ring-white/20"
            />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
              <Activity className="h-5 w-5" />
            </div>
          )}
          <div>
            <h1 className="text-sm font-semibold text-white">
              {data?.user.name || USERNAME} · GitHub Live Dashboard
            </h1>
            <p className="text-[11px] text-slate-400">
              @{USERNAME} · {data ? `Last synced ${data.fetchedAt}` : 'Not yet synced'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchGitHub}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20 disabled:opacity-50"
          title="Refresh GitHub Data (Cmd/Ctrl + R)"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Syncing…' : 'Refresh'}
        </button>
      </div>

      {/* API Error / Cached Notice */}
      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs text-amber-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <div className="font-semibold">
              {data ? 'Showing Cached GitHub Snapshot' : 'Live GitHub Data Unavailable'}
            </div>
            <p className="mt-0.5 opacity-90">{error}</p>
          </div>
        </div>
      )}

      {/* GitHub Overview */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
          <div className="text-[11px] text-slate-400">Public Repos</div>
          <div className="mt-1 text-xl font-semibold text-white">
            {data ? data.user.public_repos : '—'}
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
          <div className="text-[11px] text-slate-400">Followers</div>
          <div className="mt-1 text-xl font-semibold text-white">
            {data ? data.user.followers : '—'}
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
          <div className="text-[11px] text-slate-400">Following</div>
          <div className="mt-1 text-xl font-semibold text-white">
            {data ? data.user.following : '—'}
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
          <div className="text-[11px] text-slate-400">Open OS Windows</div>
          <div className="mt-1 text-xl font-semibold text-white">{openWindows.length}</div>
        </div>
      </div>

      {/* Language Explorer */}
      {langEntries.length > 0 && (
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
          <h2 className="mb-2.5 text-xs font-semibold tracking-wider text-slate-400 uppercase">
            Repository Language Distribution
          </h2>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-white/10">
            {langEntries.map(([lang, count], i) => {
              const colors = ['bg-sky-400', 'bg-violet-400', 'bg-emerald-400', 'bg-amber-400', 'bg-rose-400']
              return (
                <div
                  key={lang}
                  style={{ width: `${(count / totalWithLang) * 100}%` }}
                  className={colors[i % colors.length]}
                  title={`${lang}: ${count} repos`}
                />
              )
            })}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-3 text-[11px]">
            {langEntries.map(([lang, count]) => (
              <span key={lang} className="text-slate-300">
                <strong className="text-white">{lang}</strong> ({count})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Repository Explorer */}
      <div>
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
            Public Repositories
          </h2>
          <a
            href={`https://github.com/${USERNAME}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-sky-400 hover:underline"
          >
            <GitHubIcon className="h-3.5 w-3.5" /> View on GitHub
          </a>
        </div>

        {loading && !data ? (
          <div className="py-8 text-center text-xs text-slate-400">
            Loading public repositories from GitHub…
          </div>
        ) : !data || data.repos.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs text-slate-400">
            No public repository data available right now.
          </div>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {data.repos.map((repo) => {
              const matchedProj = PROJECTS.find(
                (p) => p.name.toLowerCase() === repo.name.toLowerCase(),
              )
              const updatedLabel = new Date(repo.updated_at).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })
              return (
                <div
                  key={repo.id}
                  className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.03] p-3.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <a
                        href={repo.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 truncate text-xs font-semibold text-white hover:text-sky-400"
                      >
                        {repo.name}
                        <ExternalLink className="h-3 w-3 opacity-60 shrink-0" />
                      </a>
                      {repo.language && (
                        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-slate-300">
                          {repo.language}
                        </span>
                      )}
                    </div>
                    {repo.description && (
                      <p className="mt-1 line-clamp-2 text-[11px] text-slate-400">
                        {repo.description}
                      </p>
                    )}
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3" /> {repo.stargazers_count}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <GitFork className="h-3 w-3" /> {repo.forks_count}
                      </span>
                      <span className="text-[10px]">Updated {updatedLabel}</span>
                    </div>
                    {matchedProj && (
                      <button
                        type="button"
                        onClick={() => openApp('projects', { projectId: matchedProj.id })}
                        className="text-sky-400 hover:underline"
                      >
                        Project →
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Recent Public Events */}
      <div>
        <h2 className="mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
          Recent Public Activity
        </h2>
        {!data || data.events.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs text-slate-400">
            No recent public GitHub events available from the public API.
          </div>
        ) : (
          <div className="space-y-1.5">
            {data.events.map((ev) => (
              <div
                key={ev.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs"
              >
                <span className="flex items-center gap-2 truncate">
                  <GitCommit className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span className="font-medium text-white">{ev.type.replace('Event', '')}</span>
                  <span className="truncate text-slate-400">{ev.repo.name}</span>
                </span>
                <span className="text-[10.5px] text-slate-400 shrink-0">
                  {new Date(ev.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active OS Windows */}
      <div>
        <h2 className="mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
          Active OS Windows ({APPS.length} installed)
        </h2>
        <div className="space-y-1.5">
          {openWindows.map((win) => (
            <div
              key={win.id}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs"
            >
              <span className="flex items-center gap-2">
                <Cpu className="h-3.5 w-3.5 text-sky-400" />
                <span className="font-medium text-white">{win.title}</span>
              </span>
              <button
                type="button"
                onClick={() => focusWindow(win.id)}
                className="rounded-lg bg-blue-600/85 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-blue-500"
              >
                Focus
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default ActivityMonitorApp
