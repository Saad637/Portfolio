import { motion } from 'framer-motion'
import { ArrowUpRight, Images, Star } from 'lucide-react'
import Badge from '../ui/Badge'
import { GitHubIcon } from '../ui/Icons'
import RepoMeta from './RepoMeta'
import { useGitHubRepo } from '../../hooks/useGitHub'
import { assetUrl } from '../../utils/assets'
import { repoUrl } from '../../utils/validation'

export function ProjectImage({ project, src, className = '' }) {
  const image = src ?? project.images[0]
  if (image) {
    return <img src={assetUrl(image)} alt={`Screenshot of ${project.title}`} loading="lazy" decoding="async" className={`absolute inset-0 h-full w-full object-cover ${className}`} />
  }
  // No screenshot yet: a quiet code-style placeholder instead of a broken image.
  return (
    <div className={`bg-grid absolute inset-0 flex items-center justify-center bg-surface-2 ${className}`} aria-hidden>
      <span className="font-mono text-sm text-muted">
        <span className="text-accent">&lt;</span>
        {project.title?.replace(/[[\]]/g, '').slice(0, 24) || 'project'}
        <span className="text-accent"> /&gt;</span>
      </span>
    </div>
  )
}

export default function ProjectCard({ project, onOpen, large = false }) {
  const repoState = useGitHubRepo(project.repo)
  const codeUrl = repoUrl(project.repo)

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.3 }}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-all duration-200 hover:-translate-y-1 hover:border-accent/50 hover:shadow-xl hover:shadow-accent/5 ${
        large ? 'lg:flex-row' : ''
      }`}
    >
      <button
        type="button"
        onClick={() => onOpen(project)}
        className={`relative block overflow-hidden border-b border-line text-left ${large ? 'aspect-video lg:aspect-auto lg:min-h-72 lg:w-[55%] lg:shrink-0 lg:border-r lg:border-b-0' : 'aspect-video'}`}
        aria-label={`Open details for ${project.title}`}
      >
        <ProjectImage project={project} className="transition-transform duration-500 group-hover:scale-[1.03]" />
        {project.featured && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-md bg-bg/85 px-2 py-1 text-xs font-semibold text-accent backdrop-blur">
            <Star size={12} fill="currentColor" aria-hidden /> Featured
          </span>
        )}
        {project.images.length > 1 && (
          <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-md bg-bg/85 px-2 py-1 font-mono text-xs font-semibold text-ink backdrop-blur">
            <Images size={12} aria-hidden /> {project.images.length}
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="font-mono text-xs text-accent-2">{project.category}</p>
        <h3 className="mt-1 text-lg font-bold text-ink">
          <button type="button" onClick={() => onOpen(project)} className="text-left hover:text-accent">
            {project.title}
          </button>
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{project.summary}</p>

        {project.tags.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
            {project.tags.map((t) => (
              <li key={t}>
                <Badge mono>{t}</Badge>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto pt-5">
          {project.repo && (
            <div className="mb-4">
              <RepoMeta state={repoState} />
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {codeUrl && (
              <a href={codeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-ink transition-colors hover:border-accent/60 hover:text-accent">
                <GitHubIcon size={15} /> Code
              </a>
            )}
            {project.demoUrl && (
              <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-accent-soft px-3 py-1.5 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-ink">
                Live demo <ArrowUpRight size={15} />
              </a>
            )}
            <button type="button" onClick={() => onOpen(project)} className="ml-auto text-sm font-semibold text-muted hover:text-ink">
              Details
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  )
}
