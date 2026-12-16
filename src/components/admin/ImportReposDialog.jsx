import { Plus } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { LanguageDot } from '../sections/RepoMeta'
import { useGitHubRepos } from '../../hooks/useGitHub'
import { describeGitHubError } from '../../utils/github'
import { parseRepo } from '../../utils/validation'

/** Lists the owner's public repositories so one can be turned into a project. */
export default function ImportReposDialog({ open, username, projects, onPick, onClose }) {
  const { data, error, loading } = useGitHubRepos(open ? username : null)
  const linked = new Set(projects.map((p) => parseRepo(p.repo)).filter(Boolean).map((r) => `${r.owner}/${r.repo}`.toLowerCase()))

  return (
    <Modal open={open} onClose={onClose} title={`Public repositories of ${username}`} size="md">
      {loading && <p className="text-sm text-muted">Loading repositories from GitHub…</p>}
      {error && <p className="text-sm text-danger">{describeGitHubError(error)}</p>}
      {data && data.length === 0 && <p className="text-sm text-muted">This account has no public repositories.</p>}
      {data && data.length > 0 && (
        <ul className="divide-y divide-line">
          {data.map((r) => {
            const added = linked.has(r.fullName.toLowerCase())
            return (
              <li key={r.fullName} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate font-mono text-sm font-semibold text-ink">
                    {r.name} {r.fork && <span className="text-xs font-normal text-muted">(fork)</span>}
                  </p>
                  <p className="truncate text-xs text-muted">{r.description || 'No description'}</p>
                  <p className="mt-1 text-xs text-muted">
                    <LanguageDot language={r.language} />
                  </p>
                </div>
                <Button size="sm" variant={added ? 'ghost' : 'secondary'} disabled={added} onClick={() => onPick(r)}>
                  {added ? 'Added' : (
                    <>
                      <Plus size={14} /> Use
                    </>
                  )}
                </Button>
              </li>
            )
          })}
        </ul>
      )}
    </Modal>
  )
}
