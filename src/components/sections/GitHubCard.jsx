import { ArrowUpRight, BookOpen, Users } from 'lucide-react'
import { GitHubIcon } from '../ui/Icons'
import { useGitHubUser } from '../../hooks/useGitHub'
import { describeGitHubError } from '../../utils/github'

/** Live GitHub profile summary, fetched from the public API. */
export default function GitHubCard({ username }) {
  const { data, error, loading } = useGitHubUser(username)
  if (!username) return null
  const profileUrl = `https://github.com/${username}`

  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <div className="mb-4 flex items-center gap-2 font-mono text-xs text-muted">
        <GitHubIcon size={14} /> github.com/{username}
      </div>

      {loading && (
        <div className="flex animate-pulse items-center gap-4" aria-label="Loading GitHub profile">
          <div className="h-14 w-14 rounded-full bg-surface-2" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-1/2 rounded bg-surface-2" />
            <div className="h-3 w-3/4 rounded bg-surface-2" />
          </div>
        </div>
      )}

      {error && <p className="text-sm text-muted">{describeGitHubError(error)}</p>}

      {data && (
        <>
          <div className="flex items-center gap-4">
            <img src={data.avatar} alt="" width="56" height="56" loading="lazy" className="h-14 w-14 rounded-full border border-line" />
            <div className="min-w-0">
              <p className="truncate font-bold text-ink">{data.name || data.login}</p>
              {data.bio && <p className="line-clamp-2 text-sm text-muted">{data.bio}</p>}
            </div>
          </div>
          <div className="mt-4 flex gap-5 text-sm text-muted">
            <span className="flex items-center gap-1.5">
              <BookOpen size={14} aria-hidden /> <strong className="text-ink">{data.publicRepos}</strong> repositories
            </span>
            <span className="flex items-center gap-1.5">
              <Users size={14} aria-hidden /> <strong className="text-ink">{data.followers}</strong> followers
            </span>
          </div>
        </>
      )}

      <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">
        Open GitHub profile <ArrowUpRight size={14} />
      </a>
    </div>
  )
}
