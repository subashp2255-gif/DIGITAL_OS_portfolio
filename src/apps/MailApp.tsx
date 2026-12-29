import React, { useState } from 'react'
import { Check, Copy, ExternalLink, Mail, Send } from 'lucide-react'
import { GitHubIcon, LinkedInIcon } from '../components/icons/BrandIcons'
import { osDialog } from '../components/ui/DialogProvider'
import { PROFILE, isConfiguredValue } from '../data/profile'

const MailApp: React.FC = () => {
  const hasEmail = isConfiguredValue(PROFILE.links.email)
  const hasLinkedIn = isConfiguredValue(PROFILE.links.linkedin)

  const [subject, setSubject] = useState('Opportunity / Portfolio Inquiry')
  const [body, setBody] = useState('')
  const [copied, setCopied] = useState(false)

  const handleCopyEmail = () => {
    if (!hasEmail) return
    navigator.clipboard.writeText(PROFILE.links.email)
    setCopied(true)
    osDialog.toast({ title: 'Email Copied', message: PROFILE.links.email, tone: 'success' })
    setTimeout(() => setCopied(false), 1800)
  }

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    if (!hasEmail) {
      osDialog.alert({
        title: 'Email Not Configured',
        message: 'Set PROFILE.links.email in src/data/profile.ts before publishing to enable the mailto launcher.',
        tone: 'info',
      })
      return
    }
    const mailto = `mailto:${encodeURIComponent(PROFILE.links.email)}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`
    window.location.href = mailto
  }

  return (
    <div className="mac-scroll flex h-full flex-col overflow-y-auto p-5 text-slate-100">
      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/30 text-sky-300">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">Contact {PROFILE.name}</h2>
              <p className="text-xs text-slate-400">
                {hasEmail ? PROFILE.links.email : 'Email placeholder not yet configured'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {hasEmail && (
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy Email'}
              </button>
            )}
            <a
              href={PROFILE.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              GitHub
              <ExternalLink className="h-3 w-3 opacity-70" />
            </a>
            {hasLinkedIn && (
              <a
                href={PROFILE.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
              >
                <LinkedInIcon className="h-3.5 w-3.5" />
                LinkedIn
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Compose Form */}
      <form onSubmit={handleSend} className="mt-4 flex flex-1 flex-col gap-3">
        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-400">Subject</label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-white focus:border-blue-400 focus:outline-none"
          />
        </div>

        <div className="flex flex-1 flex-col">
          <label className="mb-1 block text-[11px] font-medium text-slate-400">Message</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write your message here…"
            className="min-h-[140px] flex-1 resize-none rounded-xl border border-white/10 bg-white/[0.04] p-3 text-xs text-white placeholder-slate-500 focus:border-blue-400 focus:outline-none"
          />
        </div>

        {!hasEmail && (
          <div className="rounded-xl border border-amber-400/25 bg-amber-500/10 p-3 text-[11.5px] text-amber-200">
            Configure <code className="font-mono">PROFILE.links.email</code> in{' '}
            <code className="font-mono">src/data/profile.ts</code> to enable the direct{' '}
            <code className="font-mono">mailto:</code> launcher.
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!hasEmail}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Send className="h-3.5 w-3.5" />
            Open in Mail Client
          </button>
        </div>
      </form>
    </div>
  )
}

export default MailApp
