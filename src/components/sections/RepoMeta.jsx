import { AlertTriangle, BadgeCheck, GitFork, Star } from 'lucide-react'

// A few common GitHub language colors; anything else gets the accent color.
const LANG_COLORS = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555555',
  'C#': '#178600',
  Go: '#00ADD8',
  Rust: '#dea584',
  Kotlin: '#A97BFF',
  Dart: '#00B4AB',
  PHP: '#4F5D95',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Swift: '#F05138',
  'Jupyter Notebook': '#DA5B0B',
}

export function LanguageDot({ language }) {
  if (!language) return null
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="h-2.5 w-2.5 rounded-full" style={{ background: LANG_COLORS[language] || 'var(--accent)' }} aria-hidden />
      {language}
    </span>
  )
}

/**
 * Shows what GitHub reports about a linked repository. "Verified" appears only
 * after the repository was actually found through the API.
 */
export default function RepoMeta({ state }) {
  const { data, error, loading } = state
  if (loading) return <span className="h-3 w-28 animate-pulse rounded bg-surface-2" aria-label="Checking repository" />
  if (error) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-muted" title={error.kind === 'not-found' ? 'Repository not found or private' : 'GitHub could not be reached'}>
        <AlertTriangle size={12} className="text-danger" aria-hidden />
        {error.kind === 'not-found' ? 'Repository unavailable' : 'Repo details unavailable'}
      </span>
    )
  }
  if (!data) return null
  return (
    <span className="inline-flex flex-wrap items-center gap-3 font-mono text-xs text-muted">
      <LanguageDot language={data.language} />
      <span className="inline-flex items-center gap-1" aria-label={`${data.stars} stars`}>
        <Star size={12} aria-hidden /> {data.stars}
      </span>
      <span className="inline-flex items-center gap-1" aria-label={`${data.forks} forks`}>
        <GitFork size={12} aria-hidden /> {data.forks}
      </span>
      <span className="inline-flex items-center gap-1 text-success" title="Repository verified through the GitHub API">
        <BadgeCheck size={12} aria-hidden /> verified
      </span>
    </span>
  )
}
