import { useState } from 'react'
import { BadgeCheck, Loader2, Search } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Notice from '../ui/Notice'
import ImageListPicker from '../ui/ImageListPicker'
import { MAX_PROJECT_IMAGES } from '../../config/site'
import TagInput from '../ui/TagInput'
import { Select, TextArea, TextField, Toggle } from '../ui/Field'
import { getRepo, describeGitHubError } from '../../utils/github'
import { hasErrors, parseRepo, validateProject } from '../../utils/validation'

const NEW_CATEGORY = '__new__'

/**
 * Add / edit form for one project. Nothing is saved until "Save project";
 * closing the dialog discards the changes. The parent gives it a new `key`
 * for each project, so the form always starts fresh.
 */
export default function ProjectForm({ open, initial, categories, onSave, onClose, isNew }) {
  const [project, setProject] = useState(initial)
  const [errors, setErrors] = useState({})
  const [newCategory, setNewCategory] = useState('')
  const [repoCheck, setRepoCheck] = useState({ state: 'idle' })

  if (!project) return null

  const set = (key) => (value) => {
    setProject((p) => ({ ...p, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
    if (key === 'repo') setRepoCheck({ state: 'idle' })
  }

  const categoryOptions = [...new Set([...categories, project.category].filter(Boolean))]

  async function verifyRepo() {
    const parsed = parseRepo(project.repo)
    if (!parsed) {
      setErrors((e) => ({ ...e, repo: 'Use "username/repository" or a github.com repository link' }))
      return
    }
    setRepoCheck({ state: 'loading' })
    try {
      const repo = await getRepo(parsed.owner, parsed.repo)
      setRepoCheck({ state: 'ok', repo })
      setProject((p) => ({ ...p, repo: repo.fullName }))
    } catch (err) {
      setRepoCheck({ state: 'error', message: describeGitHubError(err) })
    }
  }

  function fillFromRepo() {
    const { repo } = repoCheck
    setProject((p) => ({
      ...p,
      summary: p.summary || repo.description.slice(0, 160),
      description: p.description || repo.description,
      demoUrl: p.demoUrl || (repo.homepage && /^https?:/.test(repo.homepage) ? repo.homepage : ''),
      tags: repo.language && !p.tags.includes(repo.language) ? [...p.tags, repo.language] : p.tags,
    }))
  }

  function submit(e) {
    e?.preventDefault()
    const category = project.category === NEW_CATEGORY ? newCategory.trim() : project.category
    const cleaned = {
      ...project,
      category,
      title: project.title.trim(),
      summary: project.summary.trim(),
      description: project.description.trim(),
      repo: project.repo.trim(),
      demoUrl: project.demoUrl.trim(),
    }
    const found = validateProject(cleaned)
    if (project.category === NEW_CATEGORY && !newCategory.trim()) found.category = 'Type a name for the new category'
    setErrors(found)
    if (hasErrors(found)) return
    onSave(cleaned)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isNew ? 'Add project' : 'Edit project'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>Save project</Button>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        {hasErrors(errors) && <Notice tone="warning" title="Please fix the highlighted fields." />}

        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Title" required value={project.title} onChange={set('title')} error={errors.title} maxLength={80} />
          <div>
            <Select
              label="Category"
              required
              value={project.category}
              onChange={set('category')}
              error={project.category === NEW_CATEGORY ? undefined : errors.category}
              options={[...categoryOptions, { value: NEW_CATEGORY, label: '+ New category…' }]}
            />
            {project.category === NEW_CATEGORY && (
              <TextField className="mt-2" label="New category name" value={newCategory} onChange={setNewCategory} error={errors.category} placeholder="e.g. Blockchain" />
            )}
          </div>
        </div>

        <TextField label="One-line summary" required value={project.summary} onChange={set('summary')} error={errors.summary} hint={`${project.summary.length}/160 · shown on the project card`} maxLength={160} />
        <TextArea label="Description" value={project.description} onChange={set('description')} rows={5} hint="Shown in the project details window: the problem, your approach, what you learned." />
        <TagInput label="Technologies" value={project.tags} onChange={set('tags')} placeholder="React, Node.js, MongoDB…" />

        <div>
          <div className="flex items-end gap-2">
            <TextField className="flex-1" label="GitHub repository" value={project.repo} onChange={set('repo')} error={errors.repo} placeholder="username/repository" />
            <Button variant="secondary" onClick={verifyRepo} disabled={!project.repo.trim() || repoCheck.state === 'loading'} className={errors.repo ? 'mb-6' : ''}>
              {repoCheck.state === 'loading' ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />} Verify
            </Button>
          </div>
          {repoCheck.state === 'ok' && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-success/30 bg-success/10 px-3 py-2 text-sm">
              <span className="flex items-center gap-1.5 text-ink">
                <BadgeCheck size={16} className="text-success" aria-hidden /> Found <strong>{repoCheck.repo.fullName}</strong>
                {repoCheck.repo.language && <span className="text-muted">· {repoCheck.repo.language}</span>}
              </span>
              {(repoCheck.repo.description || repoCheck.repo.language) && (
                <button type="button" onClick={fillFromRepo} className="font-semibold text-accent hover:underline">
                  Fill empty fields from GitHub
                </button>
              )}
            </div>
          )}
          {repoCheck.state === 'error' && <p className="mt-2 text-sm text-danger" role="alert">{repoCheck.message}</p>}
        </div>

        <TextField label="Live demo URL" type="url" value={project.demoUrl} onChange={set('demoUrl')} error={errors.demoUrl} placeholder="https://" />
        <ImageListPicker
          label="Screenshots"
          value={project.images}
          onChange={set('images')}
          max={MAX_PROJECT_IMAGES}
          hint="Select several files at once. The first is the cover on your project card; visitors see all of them in the project's gallery."
        />
        <Toggle label="Featured project" description="Featured projects are shown first, as larger cards." checked={project.featured} onChange={set('featured')} />
        <button type="submit" className="hidden" aria-hidden tabIndex={-1} />
      </form>
    </Modal>
  )
}
