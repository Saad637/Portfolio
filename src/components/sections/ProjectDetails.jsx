import { ArrowUpRight } from 'lucide-react'
import Modal from '../ui/Modal'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import { GitHubIcon } from '../ui/Icons'
import RepoMeta from './RepoMeta'
import { ProjectImage } from './ProjectCard'
import { useGitHubRepo } from '../../hooks/useGitHub'
import { repoUrl } from '../../utils/validation'

export default function ProjectDetails({ project, onClose }) {
  const repoState = useGitHubRepo(project?.repo)
  const codeUrl = project ? repoUrl(project.repo) : ''
  const description = project?.description || repoState.data?.description || project?.summary

  return (
    <Modal
      open={Boolean(project)}
      onClose={onClose}
      title={project?.title || ''}
      footer={
        project && (
          <>
            {codeUrl && (
              <Button variant="secondary" href={codeUrl}>
                <GitHubIcon size={16} /> View code
              </Button>
            )}
            {project.demoUrl && (
              <Button href={project.demoUrl}>
                Live demo <ArrowUpRight size={16} />
              </Button>
            )}
          </>
        )
      }
    >
      {project && (
        <div className="space-y-5">
          <div className="relative aspect-video overflow-hidden rounded-xl border border-line">
            <ProjectImage project={project} />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="violet">{project.category}</Badge>
            {project.repo && <RepoMeta state={repoState} />}
          </div>
          <p className="leading-relaxed whitespace-pre-line text-muted">{description}</p>
          {project.tags.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-bold text-ink">Built with</h3>
              <ul className="flex flex-wrap gap-1.5">
                {project.tags.map((t) => (
                  <li key={t}>
                    <Badge mono tone="accent">
                      {t}
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </Modal>
  )
}
