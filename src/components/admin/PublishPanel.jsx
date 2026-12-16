import { useRef, useState } from 'react'
import { CloudUpload, Download, ExternalLink, Eye, KeyRound, Loader2, RotateCcw, Upload } from 'lucide-react'
import { Link } from 'react-router-dom'
import Panel from './Panel'
import Button from '../ui/Button'
import Notice from '../ui/Notice'
import ConfirmDialog from '../ui/ConfirmDialog'
import { TextField } from '../ui/Field'
import { STORAGE_KEYS } from '../../config/site'
import { normalizePortfolio } from '../../data/schema'
import { downloadJSON } from '../../utils/files'
import { describeGitHubError, GitHubError } from '../../utils/github'
import { countPendingFiles, publishPortfolio } from '../../utils/publish'
import { readJSON, removeKey, writeJSON } from '../../utils/storage'
import { isValidGithubUsername } from '../../utils/validation'
import { usePortfolio } from '../../hooks/usePortfolio'

/** Guess owner/repo from a github.io address, so most people never type them. */
function guessRepo() {
  const host = window.location.hostname
  const match = /^([a-z0-9-]+)\.github\.io$/i.exec(host)
  if (!match) return { owner: '', repo: '' }
  const first = window.location.pathname.split('/').filter(Boolean)[0]
  const base = import.meta.env.BASE_URL.replace(/\//g, '')
  return { owner: match[1], repo: base && first === base ? base : `${match[1]}.github.io` }
}

export default function PublishPanel() {
  const { draft, published, hasChanges, updateDraft, discardDraft, markPublished, setPreviewing } = usePortfolio()
  const [config, setConfig] = useState(() => readJSON(STORAGE_KEYS.publishConfig) || { ...guessRepo(), branch: 'main' })
  const [token, setToken] = useState(() => readJSON(STORAGE_KEYS.token, '', 'session'))
  const [remember, setRemember] = useState(() => Boolean(readJSON(STORAGE_KEYS.token, '', 'session')))
  const [progress, setProgress] = useState(null)
  const [result, setResult] = useState(null) // { tone, title, body, links }
  const [confirmDiscard, setConfirmDiscard] = useState(false)
  const fileInput = useRef(null)

  const pending = countPendingFiles(draft)
  const setField = (key) => (value) => setConfig((c) => ({ ...c, [key]: value.trim() }))

  async function publish() {
    setResult(null)
    if (!isValidGithubUsername(config.owner) || !config.repo || !config.branch) {
      setResult({ tone: 'warning', title: 'Fill in the repository owner, name and branch first.' })
      return
    }
    if (!token.trim()) {
      setResult({ tone: 'warning', title: 'Paste your GitHub access token to publish.' })
      return
    }
    try {
      writeJSON(STORAGE_KEYS.publishConfig, config)
    } catch {
      /* not critical */
    }
    if (remember) writeJSON(STORAGE_KEYS.token, token.trim(), 'session')
    else removeKey(STORAGE_KEYS.token, 'session')

    try {
      const res = await publishPortfolio({ ...config, token: token.trim(), data: draft, onProgress: setProgress })
      markPublished(res.data)
      setResult({
        tone: 'success',
        title: 'Published! Your site is rebuilding now.',
        body: 'GitHub Actions is building and deploying the new version. Visitors will see it in about 1–2 minutes. Refresh the live site after the workflow shows a green check.',
        links: [
          { href: res.actionsUrl, label: 'Watch the deployment' },
          { href: res.commitUrl, label: 'View the commit' },
        ],
      })
    } catch (err) {
      const msg = err instanceof GitHubError ? describeGitHubError(err) : err.message
      const hint =
        err?.kind === 'not-found'
          ? 'Check the owner, repository and branch names, and that the token has access to this repository.'
          : err?.status === 409 || err?.status === 422
            ? 'The branch changed while publishing. Try again.'
            : undefined
      setResult({ tone: 'warning', title: msg, body: hint })
    } finally {
      setProgress(null)
    }
  }

  async function importFile(file) {
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text())
      if (!parsed || typeof parsed !== 'object' || !parsed.profile) throw new Error('This file is not a portfolio backup')
      const res = updateDraft(normalizePortfolio(parsed))
      setResult(res.ok ? { tone: 'success', title: 'Backup imported into your draft.', body: 'Review it, then publish when ready.' } : { tone: 'warning', title: res.error })
    } catch (err) {
      setResult({ tone: 'warning', title: `Import failed: ${err.message}` })
    } finally {
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  return (
    <div className="space-y-6">
      <Panel title="Status">
        {hasChanges ? (
          <Notice tone="info" title="You have unpublished changes.">
            They are saved only in this browser. Visitors still see the published version until you publish.
            {pending > 0 && ` ${pending} new file${pending > 1 ? 's' : ''} (images / PDF) will be uploaded.`}
          </Notice>
        ) : (
          <Notice tone="success" title="Everything is published.">
            {published?.updatedAt ? `Last published ${new Date(published.updatedAt).toLocaleString()}.` : 'The site shows the content from public/data/portfolio.json.'}
          </Notice>
        )}
        {hasChanges && (
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/" onClick={() => setPreviewing(true)} className="inline-flex h-10 items-center gap-2 rounded-lg border border-line px-4 text-sm font-semibold text-ink hover:border-accent/60 hover:text-accent">
              <Eye size={16} /> Preview draft on the site
            </Link>
            <Button variant="danger-ghost" onClick={() => setConfirmDiscard(true)}>
              <RotateCcw size={16} /> Discard draft
            </Button>
          </div>
        )}
      </Panel>

      <Panel title="Publish to GitHub" description="Commits your draft to the repository. GitHub Actions then redeploys the site automatically.">
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField label="Repository owner" value={config.owner} onChange={setField('owner')} placeholder="your-username" />
          <TextField label="Repository name" value={config.repo} onChange={setField('repo')} placeholder="portfolio" />
          <TextField label="Branch" value={config.branch} onChange={setField('branch')} placeholder="main" />
        </div>

        <div className="mt-4">
          <TextField
            label="GitHub access token"
            type="password"
            value={token}
            onChange={setToken}
            autoComplete="off"
            spellCheck={false}
            placeholder="github_pat_…"
            hint="Kept in this tab's memory only. It is never written into your site's code."
          />
          <label className="mt-2 flex items-center gap-2 text-sm text-muted">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
            Remember until I close this tab
          </label>
        </div>

        <details className="mt-4 rounded-xl border border-line bg-bg/40 p-4 text-sm text-muted">
          <summary className="flex cursor-pointer items-center gap-2 font-semibold text-ink">
            <KeyRound size={15} /> How to create a safe token (2 minutes)
          </summary>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5">
            <li>
              Open{' '}
              <a className="text-accent underline" href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer">
                GitHub → Settings → Developer settings → Fine-grained tokens
              </a>
              .
            </li>
            <li>Name it “portfolio dashboard” and pick an expiration (90 days is a good default).</li>
            <li>
              Repository access: <strong className="text-ink">Only select repositories</strong> → choose your portfolio repository.
            </li>
            <li>
              Permissions → Repository permissions → <strong className="text-ink">Contents: Read and write</strong>. Nothing else.
            </li>
            <li>Generate, copy, and paste it above. Store it in a password manager, never in your code.</li>
          </ol>
          <p className="mt-3">This token can only change files in that one repository, so even if it leaked, your other repositories and account stay safe. Revoke it any time from the same page.</p>
        </details>

        {result && (
          <Notice tone={result.tone} title={result.title} className="mt-4">
            {result.body}
            {result.links && (
              <span className="mt-2 flex flex-wrap gap-4">
                {result.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-accent hover:underline">
                    {l.label} <ExternalLink size={13} />
                  </a>
                ))}
              </span>
            )}
          </Notice>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button size="lg" onClick={publish} disabled={Boolean(progress) || !hasChanges}>
            {progress ? <Loader2 size={18} className="animate-spin" /> : <CloudUpload size={18} />}
            {progress ? `${progress}…` : 'Publish changes'}
          </Button>
          {!hasChanges && !progress && <span className="text-sm text-muted">Nothing new to publish.</span>}
        </div>
      </Panel>

      <Panel title="Backup & manual publishing" description="Keep a copy of your content, move it to another browser, or publish without a token.">
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => downloadJSON(draft, 'portfolio.json')}>
            <Download size={16} /> Export draft as JSON
          </Button>
          <Button variant="secondary" onClick={() => fileInput.current?.click()}>
            <Upload size={16} /> Import JSON backup
          </Button>
          <input ref={fileInput} type="file" accept="application/json,.json" className="sr-only" aria-label="Import JSON backup" onChange={(e) => importFile(e.target.files?.[0])} />
        </div>
        <p className="mt-3 text-sm text-muted">
          Manual route: export, replace <code className="rounded bg-surface-2 px-1 font-mono text-xs">public/data/portfolio.json</code> in your project with the downloaded file, then commit and push. Images stay embedded inside the JSON in this case, which makes the file larger.
        </p>
      </Panel>

      <ConfirmDialog
        open={confirmDiscard}
        title="Discard all unpublished changes?"
        message="Your draft will be deleted from this browser and the dashboard will go back to the published content. Export a backup first if you might need it."
        confirmLabel="Discard draft"
        onConfirm={() => {
          discardDraft()
          setConfirmDiscard(false)
          setResult(null)
        }}
        onCancel={() => setConfirmDiscard(false)}
      />
    </div>
  )
}
