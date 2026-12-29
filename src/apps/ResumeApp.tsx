import React, { useEffect, useRef, useState } from 'react'
import { Download, ExternalLink, FileText, Printer, ZoomIn, ZoomOut } from 'lucide-react'
import * as pdfjsLib from 'pdfjs-dist'
import { PROFILE, isConfiguredValue } from '../data/profile'
import { PROJECTS } from '../data/projects'
import { SKILLS } from '../data/skills'

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString()

const ResumeApp: React.FC = () => {
  const hasPdfUrl = isConfiguredValue(PROFILE.links.resume)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [pdfError, setPdfError] = useState<string | null>(null)
  const [loadingPdf, setLoadingPdf] = useState(false)
  const [scale, setScale] = useState(1.1)
  const [pageNum, setPageNum] = useState(1)
  const [numPages, setNumPages] = useState(0)

  useEffect(() => {
    if (!hasPdfUrl) return
    let cancelled = false
    setLoadingPdf(true)
    setPdfError(null)

    const load = async () => {
      try {
        const doc = await pdfjsLib.getDocument({ url: PROFILE.links.resume as string }).promise
        if (cancelled) return
        setNumPages(doc.numPages)
        const page = await doc.getPage(pageNum)
        if (cancelled) return
        const viewport = page.getViewport({ scale })
        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext('2d')
        if (!ctx) return
        canvas.height = viewport.height
        canvas.width = viewport.width
        await page.render({ canvasContext: ctx, viewport, canvas }).promise
      } catch (err) {
        if (!cancelled) {
          setPdfError(err instanceof Error ? err.message : 'Unable to load PDF document.')
        }
      } finally {
        if (!cancelled) setLoadingPdf(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [hasPdfUrl, pageNum, scale])

  return (
    <div className="flex h-full flex-col text-slate-100">
      {/* Preview Toolbar */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/10 bg-white/[0.04] px-4">
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <FileText className="h-4 w-4 text-rose-400" />
          <span className="font-medium text-white">Subash_P_Resume.pdf</span>
          {hasPdfUrl && numPages > 0 && (
            <span className="text-slate-400">
              Page {pageNum} of {numPages}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {hasPdfUrl && (
            <>
              <button
                type="button"
                onClick={() => setScale((s) => Math.max(0.7, Number((s - 0.15).toFixed(2))))}
                className="rounded-lg bg-white/8 p-1.5 text-slate-200 hover:bg-white/15"
                title="Zoom Out"
                aria-label="Zoom Out"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setScale((s) => Math.min(2, Number((s + 0.15).toFixed(2))))}
                className="rounded-lg bg-white/8 p-1.5 text-slate-200 hover:bg-white/15"
                title="Zoom In"
                aria-label="Zoom In"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <a
                href={PROFILE.links.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-white/20"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open
              </a>
              <a
                href={PROFILE.links.resume}
                download="Subash_P_Resume.pdf"
                className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-500"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </a>
            </>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-white/20"
          >
            <Printer className="h-3.5 w-3.5" />
            Print
          </button>
        </div>
      </div>

      {/* Document Body */}
      <div className="mac-scroll flex-1 overflow-y-auto bg-black/25 p-6">
        {hasPdfUrl ? (
          <div className="flex flex-col items-center">
            {loadingPdf && <div className="py-12 text-xs text-slate-300">Rendering PDF…</div>}
            {pdfError && (
              <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-4 text-xs text-rose-200">
                Could not render PDF inline ({pdfError}). Use the Open button above to view it directly.
              </div>
            )}
            <canvas ref={canvasRef} className="rounded-lg shadow-2xl" />
            {numPages > 1 && (
              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  disabled={pageNum <= 1}
                  onClick={() => setPageNum((p) => Math.max(1, p - 1))}
                  className="rounded-lg bg-white/10 px-3 py-1 text-xs disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={pageNum >= numPages}
                  onClick={() => setPageNum((p) => Math.min(numPages, p + 1))}
                  className="rounded-lg bg-white/10 px-3 py-1 text-xs disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Clean Structured Document Preview when PDF URL placeholder is not yet replaced */
          <div className="mx-auto max-w-2xl rounded-xl bg-white p-8 text-slate-900 shadow-2xl">
            <div className="border-b border-slate-200 pb-4">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">{PROFILE.name}</h1>
              <p className="mt-0.5 text-xs font-medium text-blue-700">{PROFILE.role}</p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600">
                <span>GitHub: {PROFILE.links.github}</span>
                <span>
                  Email:{' '}
                  {isConfiguredValue(PROFILE.links.email)
                    ? PROFILE.links.email
                    : 'Configure in src/data/profile.ts'}
                </span>
                <span>
                  LinkedIn:{' '}
                  {isConfiguredValue(PROFILE.links.linkedin)
                    ? PROFILE.links.linkedin
                    : 'Configure in src/data/profile.ts'}
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-4 text-xs leading-relaxed">
              <section>
                <h2 className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  Education
                </h2>
                <div className="mt-1 flex justify-between font-semibold text-slate-900">
                  <span>{PROFILE.education.degree}</span>
                  <span>Expected {PROFILE.education.expectedGraduation}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{PROFILE.education.institution}</span>
                  <span>CGPA: {PROFILE.education.cgpa}</span>
                </div>
              </section>

              <section>
                <h2 className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  Technical Skills
                </h2>
                <p className="mt-1 text-slate-700">
                  {SKILLS.map((s) => s.name).join(' · ')}
                </p>
              </section>

              <section>
                <h2 className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  Projects
                </h2>
                <div className="mt-1.5 space-y-2">
                  {PROJECTS.map((p) => (
                    <div key={p.id}>
                      <div className="font-semibold text-slate-900">
                        {p.name}{' '}
                        <span className="font-normal text-slate-500">— {p.tagline}</span>
                      </div>
                      <p className="text-slate-700">{p.summary}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600">
              Note: Replace <code className="font-mono">[INSERT RESUME URL]</code> in{' '}
              <code className="font-mono">src/data/profile.ts</code> with a hosted PDF link or{' '}
              <code className="font-mono">/resume.pdf</code> to enable live PDF.js rendering and direct download.
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ResumeApp
