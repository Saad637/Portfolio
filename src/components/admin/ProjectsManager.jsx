import { useState } from 'react'
import { Pencil, Plus, Star, Trash2 } from 'lucide-react'
import Panel from './Panel'
import SaveStatus from './SaveStatus'
import ProjectForm from './ProjectForm'
import ImportReposDialog from './ImportReposDialog'
import ReorderButtons from './ReorderButtons'
import { moveItem } from '../../utils/list'
import Button from '../ui/Button'
import Badge from '../ui/Badge'
import ConfirmDialog from '../ui/ConfirmDialog'
import { GitHubIcon } from '../ui/Icons'
import { assetUrl } from '../../utils/assets'
import { emptyProject } from '../../data/schema'
import { usePortfolio } from '../../hooks/usePortfolio'
import { useSaveStatus } from '../../hooks/useSaveStatus'

function prettify(name) {
  return name.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

export default function ProjectsManager() {
  const { draft } = usePortfolio()
  const { status, save } = useSaveStatus()
  const [editing, setEditing] = useState(null) // { project, isNew }
  const [deleting, setDeleting] = useState(null)
  const [importing, setImporting] = useState(false)

  const projects = draft.projects
  const username = draft.profile.githubUsername

  function handleSave(project) {
    const ok = save((d) => {
      const exists = d.projects.some((p) => p.id === project.id)
      d.projects = exists ? d.projects.map((p) => (p.id === project.id ? project : p)) : [...d.projects, project]
      if (project.category && !d.categories.includes(project.category)) d.categories.push(project.category)
      return d
    }, editing?.isNew ? `Added “${project.title}”` : `Updated “${project.title}”`)
    if (ok) setEditing(null)
  }

  function confirmDelete() {
    save((d) => ({ ...d, projects: d.projects.filter((p) => p.id !== deleting.id) }), `Deleted “${deleting.title}”`)
    setDeleting(null)
  }

  const move = (from, to) => save((d) => ({ ...d, projects: moveItem(d.projects, from, to) }), 'Order updated')
  const toggleFeatured = (id) =>
    save((d) => ({ ...d, projects: d.projects.map((p) => (p.id === id ? { ...p, featured: !p.featured } : p)) }), 'Featured status updated')

  function pickRepo(repo) {
    setImporting(false)
    setEditing({
      isNew: true,
      project: {
        ...emptyProject(),
        title: prettify(repo.name),
        summary: repo.description.slice(0, 160),
        description: repo.description,
        repo: repo.fullName,
        demoUrl: repo.homepage && /^https?:/.test(repo.homepage) ? repo.homepage : '',
        tags: repo.language ? [repo.language] : [],
      },
    })
  }

  return (
    <>
      <Panel
        title={`Projects (${projects.length})`}
        description="The order here is the order on your site. Featured projects appear first as large cards."
        actions={
          <>
            {username && (
              <Button variant="secondary" size="sm" onClick={() => setImporting(true)}>
                <GitHubIcon size={14} /> Import from GitHub
              </Button>
            )}
            <Button size="sm" onClick={() => setEditing({ isNew: true, project: emptyProject() })}>
              <Plus size={14} /> Add project
            </Button>
          </>
        }
      >
        <div className="mb-3 min-h-5">
          <SaveStatus status={status} />
        </div>

        {projects.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted">No projects yet. Add your first one.</p>
        ) : (
          <ul className="space-y-2" aria-label="Projects">
            {projects.map((p, i) => (
              <li key={p.id} className="flex items-center gap-3 rounded-xl border border-line bg-bg/40 p-2.5 pr-3">
                <ReorderButtons index={i} total={projects.length} onMove={move} label={p.title} />
                <div className="h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-line bg-surface-2">
                  {p.images[0] && <img src={assetUrl(p.images[0])} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">{p.title || 'Untitled'}</p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                    <Badge>{p.category}</Badge>
                    {p.images.length > 1 && <span className="text-xs text-muted">{p.images.length} screenshots</span>}
                    {p.repo && <span className="truncate font-mono text-xs text-muted">{p.repo}</span>}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleFeatured(p.id)}
                  aria-pressed={p.featured}
                  aria-label={p.featured ? `Unfeature ${p.title}` : `Feature ${p.title}`}
                  title={p.featured ? 'Featured' : 'Mark as featured'}
                  className={`rounded-lg p-2 transition-colors hover:bg-surface-2 ${p.featured ? 'text-accent' : 'text-muted'}`}
                >
                  <Star size={16} fill={p.featured ? 'currentColor' : 'none'} />
                </button>
                <button type="button" onClick={() => setEditing({ isNew: false, project: p })} className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-ink" aria-label={`Edit ${p.title}`}>
                  <Pencil size={16} />
                </button>
                <button type="button" onClick={() => setDeleting(p)} className="rounded-lg p-2 text-muted hover:bg-danger/10 hover:text-danger" aria-label={`Delete ${p.title}`}>
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <ProjectForm
        key={editing ? editing.project.id : 'closed'}
        open={Boolean(editing)}
        initial={editing?.project}
        isNew={editing?.isNew}
        categories={draft.categories}
        onSave={handleSave}
        onClose={() => setEditing(null)}
      />
      <ImportReposDialog open={importing} username={username} projects={projects} onPick={pickRepo} onClose={() => setImporting(false)} />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete project?"
        message={`“${deleting?.title}” will be removed from your draft. This cannot be undone, unless you discard the draft before publishing.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  )
}
