import { useMemo, useState } from 'react'
import { AnimatePresence, LayoutGroup } from 'framer-motion'
import Section from '../ui/Section'
import ProjectCard from './ProjectCard'
import ProjectDetails from './ProjectDetails'
import RecentRepos from './RecentRepos'

export default function Projects({ projects, githubUsername, index }) {
  const [filter, setFilter] = useState('All')
  const [open, setOpen] = useState(null)

  // Only offer filters for categories that actually have projects.
  const filters = useMemo(() => ['All', ...new Set(projects.map((p) => p.category))], [projects])
  const visible = filter === 'All' ? projects : projects.filter((p) => p.category === filter)
  const featured = filter === 'All' ? visible.filter((p) => p.featured) : []
  const rest = filter === 'All' ? visible.filter((p) => !p.featured) : visible

  return (
    <Section id="projects" index={index} eyebrow="projects" title="Things I've built" intro="Selected work from coursework, personal projects and experiments.">
      {projects.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line p-10 text-center text-muted">Projects will appear here soon.</p>
      ) : (
        <>
          {filters.length > 2 && (
            <div role="group" aria-label="Filter projects by category" className="mb-8 flex flex-wrap gap-2">
              {filters.map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                  className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
                    filter === f ? 'border-accent bg-accent text-accent-ink' : 'border-line text-muted hover:border-accent/50 hover:text-ink'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          )}

          <LayoutGroup>
            {featured.length > 0 && (
              <div className="mb-6 grid gap-6">
                <AnimatePresence mode="popLayout">
                  {featured.map((p) => (
                    <ProjectCard key={p.id} project={p} onOpen={setOpen} large />
                  ))}
                </AnimatePresence>
              </div>
            )}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {rest.map((p) => (
                  <ProjectCard key={p.id} project={p} onOpen={setOpen} />
                ))}
              </AnimatePresence>
            </div>
          </LayoutGroup>
        </>
      )}

      <RecentRepos username={githubUsername} projects={projects} />
      <ProjectDetails project={open} onClose={() => setOpen(null)} />
    </Section>
  )
}
