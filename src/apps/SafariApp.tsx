import React, { useEffect, useState } from 'react'
import { ExternalLink, Globe, Lock, RotateCw } from 'lucide-react'
import { PROFILE, isConfiguredValue } from '../data/profile'

const BOOKMARKS = [
  { label: 'GitHub Profile', url: PROFILE.links.github },
  ...(isConfiguredValue(PROFILE.links.linkedin)
    ? [{ label: 'LinkedIn', url: PROFILE.links.linkedin }]
    : []),
]

const SafariApp: React.FC<{ payload?: Record<string, unknown> }> = ({ payload }) => {
  const initialUrl = (payload?.url as string) || PROFILE.links.github
  const [urlInput, setUrlInput] = useState(initialUrl)
  const [activeUrl, setActiveUrl] = useState(initialUrl)

  useEffect(() => {
    if (payload?.url && typeof payload.url === 'string') {
      setUrlInput(payload.url)
      setActiveUrl(payload.url)
    }
  }, [payload?.url])

  const handleNavigate = (e: React.FormEvent) => {
    e.preventDefault()
    const normalized = urlInput.startsWith('http') ? urlInput : `https://${urlInput}`
    setActiveUrl(normalized)
    setUrlInput(normalized)
  }

  return (
    <div className="flex h-full flex-col text-slate-100">
      {/* Safari Toolbar */}
      <div className="flex shrink-0 flex-col border-b border-white/10 bg-white/[0.04]">
        <div className="flex items-center gap-2 px-3 py-2">
          <form onSubmit={handleNavigate} className="flex flex-1 items-center gap-2 rounded-lg border border-white/10 bg-black/30 px-3 py-1.5">
            <Lock className="h-3 w-3 text-emerald-400 shrink-0" />
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="w-full bg-transparent text-xs text-slate-200 focus:outline-none"
              aria-label="Safari Address Bar"
            />
          </form>
          <button
            type="button"
            onClick={() => setActiveUrl(urlInput)}
            className="rounded-lg bg-white/8 p-1.5 text-slate-300 hover:bg-white/15 hover:text-white"
            aria-label="Reload"
          >
            <RotateCw className="h-3.5 w-3.5" />
          </button>
          <a
            href={activeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-500"
          >
            Open Tab
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        {/* Bookmarks Bar */}
        <div className="flex items-center gap-2 border-t border-white/5 px-3 py-1.5 text-[11px]">
          <span className="text-slate-400">Bookmarks:</span>
          {BOOKMARKS.map((bm) => (
            <button
              key={bm.label}
              type="button"
              onClick={() => {
                setUrlInput(bm.url)
                setActiveUrl(bm.url)
              }}
              className="rounded px-2 py-0.5 text-sky-300 hover:bg-white/10"
            >
              {bm.label}
            </button>
          ))}
        </div>
      </div>

      {/* Safe External Preview Card (avoids broken X-Frame-Options blank frames) */}
      <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 shadow-lg">
          <Globe className="h-8 w-8 text-white" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-white">External Web Destination</h2>
        <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-300">
          Many external sites (such as GitHub and LinkedIn) block embedded iframes via security headers.
          Use the button below to launch this verified link in a full browser tab.
        </p>
        <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 font-mono text-xs text-sky-300">
          {activeUrl}
        </div>
        <a
          href={activeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:bg-blue-500"
        >
          Open {activeUrl} in New Tab
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  )
}

export default SafariApp
