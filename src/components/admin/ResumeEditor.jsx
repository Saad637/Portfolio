import { useRef, useState } from 'react'
import { ExternalLink, FileText, Link as LinkIcon, Trash2, Upload } from 'lucide-react'
import Panel from './Panel'
import SaveStatus from './SaveStatus'
import Button from '../ui/Button'
import { TextField } from '../ui/Field'
import { readResume } from '../../utils/files'
import { assetUrl, isDataUrl } from '../../utils/assets'
import { isValidUrl } from '../../utils/validation'
import { usePortfolio } from '../../hooks/usePortfolio'
import { useSaveStatus } from '../../hooks/useSaveStatus'

export default function ResumeEditor() {
  const { draft } = usePortfolio()
  const { status, save } = useSaveStatus()
  const [link, setLink] = useState('')
  const [error, setError] = useState('')
  const input = useRef(null)
  const resume = draft.profile.resume

  const setResume = (value, msg) => save((d) => ({ ...d, profile: { ...d.profile, resume: value } }), msg)

  async function upload(file) {
    if (!file) return
    setError('')
    try {
      setResume(await readResume(file), 'Resume uploaded to your draft')
    } catch (err) {
      setError(err.message)
    } finally {
      if (input.current) input.current.value = ''
    }
  }

  function submitLink(e) {
    e.preventDefault()
    if (!isValidUrl(link)) {
      setError('Enter a full link starting with https://')
      return
    }
    setError('')
    if (setResume(link.trim(), 'Resume link saved')) setLink('')
  }

  return (
    <Panel title="Resume" description="Upload a PDF (committed to your repository when you publish) or link to one hosted elsewhere.">
      <div className="mb-4 min-h-5">
        <SaveStatus status={status} />
      </div>

      {resume ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-bg/40 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <FileText className="shrink-0 text-accent" size={22} aria-hidden />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">{isDataUrl(resume) ? 'Uploaded PDF (not published yet)' : resume.startsWith('uploads/') ? 'PDF in your repository' : 'External link'}</p>
              {!isDataUrl(resume) && <p className="truncate font-mono text-xs text-muted">{resume}</p>}
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" href={assetUrl(resume)} external>
              <ExternalLink size={14} /> Open
            </Button>
            <Button variant="danger-ghost" size="sm" onClick={() => setResume('', 'Resume removed')}>
              <Trash2 size={14} /> Remove
            </Button>
          </div>
        </div>
      ) : (
        <p className="mb-6 rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">No resume yet. The Resume section stays hidden until you add one.</p>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <p className="label">Upload a PDF</p>
          <input ref={input} type="file" accept="application/pdf" className="sr-only" id="resume-file" onChange={(e) => upload(e.target.files?.[0])} />
          <Button variant="secondary" onClick={() => input.current?.click()}>
            <Upload size={16} /> Choose PDF (max 2 MB)
          </Button>
        </div>
        <form onSubmit={submitLink} noValidate>
          <div className="flex items-end gap-2">
            <TextField className="flex-1" label="…or paste a link" type="url" value={link} onChange={setLink} placeholder="https://drive.google.com/…" />
            <Button type="submit" variant="secondary">
              <LinkIcon size={16} /> Use
            </Button>
          </div>
        </form>
      </div>
      {error && <p className="mt-3 text-sm font-medium text-danger" role="alert">{error}</p>}
    </Panel>
  )
}
