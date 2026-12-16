import { ArrowUpRight, Star } from 'lucide-react'
import Reveal from '../ui/Reveal'
import { LanguageDot } from './RepoMeta'
import { useGitHubRepos } from '../../hooks/useGitHub'
import { describeGitHubError } from '../../utils/github'
import { parseRepo } from '../../utils/validation'

/**
 * Other public repositories from the owner's GitHub account (forks, archived
 * repos and repos already shown as projects are left out).
 */
export default function RecentRepos({ username, projects }) {
  const { data, error, loading } = useGitHubRepos(username)
  if (!username) return null

  const linked = new Set(
    projects
      .map((p) => parseRepo(p.repo))
      .filter(Boolean)
      .map((r) => `${r.owner}/${r.repo}`.toLowerCase()),
  )
  const repos = (data || []).filter((r) => !r.fork && !r.archived && !linked.has(r.fullName.toLowerCase())).slice(0, 6)

  if (!loading && !error && repos.length === 0) return null

  return (
    <div className="mt-16">
      <Reveal className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-xl font-bold text-ink">More on GitHub</h3>
        <a href={`https://github.com/${username}?tab=repositories`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">
          All repositories <ArrowUpRight size={14} />
        </a>
      </Reveal>

      {loading && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading repositories">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl border border-line bg-surface" />
          ))}
        </div>
      )}

      {error && <p className="rounded-xl border border-line bg-surface p-4 text-sm text-muted">{describeGitHubError(error)}</p>}

      {repos.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {repos.map((r, i) => (
            <Reveal as="li" key={r.fullName} delay={i * 0.04}>
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="group flex h-full flex-col rounded-xl border border-line bg-surface p-4 transition-colors hover:border-accent/50">
                <span className="flex items-center justify-between gap-2 font-mono text-sm font-semibold text-ink group-hover:text-accent">
                  <span className="truncate">{r.name}</span>
                  <ArrowUpRight size={14} className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                </span>
                <span className="mt-1.5 line-clamp-2 flex-1 text-sm text-muted">{r.description || 'No description provided.'}</span>
                <span className="mt-3 flex items-center gap-4 font-mono text-xs text-muted">
                  <LanguageDot language={r.language} />
                  <span className="inline-flex items-center gap-1">
                    <Star size={12} aria-hidden /> {r.stars}
                  </span>
                </span>
              </a>
            </Reveal>
          ))}
        </ul>
      )}
    </div>
  )
}
