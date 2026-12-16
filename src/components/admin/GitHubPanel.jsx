import { useState } from 'react'
import { BadgeCheck, Loader2, Search } from 'lucide-react'
import Panel from './Panel'
import SaveStatus from './SaveStatus'
import Button from '../ui/Button'
import Badge from '../ui/Badge'
import { TextField } from '../ui/Field'
import GitHubCard from '../sections/GitHubCard'
import { useGitHubRepos } from '../../hooks/useGitHub'
import { describeGitHubError, getUser } from '../../utils/github'
import { isValidGithubUsername, parseRepo } from '../../utils/validation'
import { usePortfolio } from '../../hooks/usePortfolio'
import { useSaveStatus } from '../../hooks/useSaveStatus'

/** Connect a GitHub username and see which repositories are linked to projects. */
export default function GitHubPanel() {
  const { draft } = usePortfolio()
  const { status, save } = useSaveStatus()
  const current = draft.profile.githubUsername
  const [username, setUsername] = useState(current)
  const [check, setCheck] = useState({ state: 'idle' })
  const repos = useGitHubRepos(current)

  async function verifyAndSave(e) {
    e.preventDefault()
    const value = username.trim()
    if (!value) {
      save((d) => ({ ...d, profile: { ...d.profile, githubUsername: '' } }), 'GitHub disconnected')
      setCheck({ state: 'idle' })
      return
    }
    if (!isValidGithubUsername(value)) {
      setCheck({ state: 'error', message: 'That is not a valid GitHub username.' })
      return
    }
    setCheck({ state: 'loading' })
    try {
      const user = await getUser(value)
      setCheck({ state: 'ok' })
      setUsername(user.login)
      save((d) => ({ ...d, profile: { ...d.profile, githubUsername: user.login } }), `Connected to ${user.login}`)
    } catch (err) {
      setCheck({ state: 'error', message: describeGitHubError(err) })
    }
  }

  const linked = new Map(
    draft.projects
      .map((p) => [parseRepo(p.repo), p.title])
      .filter(([r]) => r)
      .map(([r, t]) => [`${r.owner}/${r.repo}`.toLowerCase(), t]),
  )

  return (
    <div className="space-y-6">
      <Panel title="GitHub account" description="Only public information is read. No token is needed for this.">
        <form onSubmit={verifyAndSave} noValidate className="flex flex-wrap items-end gap-2">
          <TextField className="min-w-[14rem] flex-1" label="GitHub username" value={username} onChange={setUsername} placeholder="octocat" error={check.state === 'error' ? check.message : undefined} />
          <Button type="submit" disabled={check.state === 'loading'} className={check.state === 'error' ? 'mb-6' : ''}>
            {check.state === 'loading' ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />} Verify & save
          </Button>
        </form>
        <div className="mt-3 min-h-5">
          <SaveStatus status={status} />
        </div>
        {current && (
          <div className="mt-4 max-w-md">
            <GitHubCard username={current} />
          </div>
        )}
      </Panel>

      {current && (
        <Panel title="Public repositories" description="Repositories linked to a project are marked. Unlinked, non-fork repositories appear under “More on GitHub” on your site.">
          {repos.loading && <p className="text-sm text-muted">Loading…</p>}
          {repos.error && <p className="text-sm text-danger">{describeGitHubError(repos.error)}</p>}
          {repos.data && (
            <ul className="divide-y divide-line">
              {repos.data.map((r) => (
                <li key={r.fullName} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="truncate font-mono text-ink hover:text-accent">
                    {r.name}
                  </a>
                  <span className="flex shrink-0 items-center gap-2">
                    {r.fork && <Badge>fork</Badge>}
                    {linked.has(r.fullName.toLowerCase()) && (
                      <Badge tone="success">
                        <BadgeCheck size={12} /> {linked.get(r.fullName.toLowerCase())}
                      </Badge>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      )}
    </div>
  )
}
