import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Award, Briefcase, CloudUpload, Code2, FileText, FolderGit2, GraduationCap, Loader2, User } from 'lucide-react'
import ThemeToggle from '../components/layout/ThemeToggle'
import { GitHubIcon } from '../components/ui/Icons'
import ProfileEditor from '../components/admin/ProfileEditor'
import ProjectsManager from '../components/admin/ProjectsManager'
import ListSectionEditor from '../components/admin/ListSectionEditor'
import ResumeEditor from '../components/admin/ResumeEditor'
import GitHubPanel from '../components/admin/GitHubPanel'
import PublishPanel from '../components/admin/PublishPanel'
import { usePortfolio } from '../hooks/usePortfolio'

const join = (...parts) => parts.filter(Boolean).join(' · ')

const TABS = [
  { id: 'projects', label: 'Projects', icon: FolderGit2, render: () => <ProjectsManager /> },
  { id: 'profile', label: 'Profile', icon: User, render: () => <ProfileEditor /> },
  {
    id: 'education',
    label: 'Education',
    icon: GraduationCap,
    render: () => (
      <ListSectionEditor section="education" title="Education" itemName="Education" description="Degrees, schools and coursework." summarize={(e) => ({ primary: e.degree || 'Untitled', secondary: join(e.institution, [e.start, e.end].filter(Boolean).join(' – ')) })} />
    ),
  },
  {
    id: 'skills',
    label: 'Skills',
    icon: Code2,
    render: () => (
      <ListSectionEditor section="skills" title="Skill groups" itemName="Skill group" description="Group skills by category, such as Languages, Frontend, Databases, Tools." summarize={(s) => ({ primary: s.category || 'Untitled', secondary: s.items.join(', ') })} />
    ),
  },
  {
    id: 'experience',
    label: 'Experience',
    icon: Briefcase,
    render: () => (
      <ListSectionEditor section="experience" title="Experience" itemName="Experience" description="Internships, part-time work, freelancing, teaching assistant roles, society positions." summarize={(x) => ({ primary: join(x.role, x.org) || 'Untitled', secondary: join(x.type, [x.start, x.end].filter(Boolean).join(' – ')) })} />
    ),
  },
  {
    id: 'achievements',
    label: 'Achievements',
    icon: Award,
    render: () => (
      <ListSectionEditor section="achievements" title="Certifications & achievements" itemName="Achievement" description="Certificates, competitions, hackathons, scholarships, dean's list." summarize={(a) => ({ primary: a.title || 'Untitled', secondary: join(a.kind, a.issuer, a.date) })} />
    ),
  },
  { id: 'resume', label: 'Resume', icon: FileText, render: () => <ResumeEditor /> },
  { id: 'github', label: 'GitHub', icon: GitHubIcon, render: () => <GitHubPanel /> },
  { id: 'publish', label: 'Publish', icon: CloudUpload, render: () => <PublishPanel /> },
]

export default function AdminPage() {
  const { status, draft, loadError, reload, hasChanges } = usePortfolio()
  const [params, setParams] = useSearchParams()
  const tab = TABS.find((t) => t.id === params.get('tab')) || TABS[0]

  useEffect(() => {
    document.title = `Dashboard · ${tab.label}`
    // Keep the dashboard out of search engines.
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [tab.label])

  if (status === 'loading' && !draft) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted" role="status">
        <Loader2 className="mr-2 animate-spin" size={20} /> Loading content…
      </div>
    )
  }
  if (!draft) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 text-center">
        <p className="font-semibold text-ink">Could not load portfolio data.</p>
        <p className="text-sm text-muted">{loadError}</p>
        <button type="button" onClick={reload} className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-ink">
          Try again
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link to="/" className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-muted hover:bg-surface-2 hover:text-ink">
              <ArrowLeft size={16} /> <span className="hidden sm:inline">View site</span>
            </Link>
            <span className="h-5 w-px bg-line" aria-hidden />
            <h1 className="text-sm font-bold text-ink">Portfolio dashboard</h1>
          </div>
          <div className="flex items-center gap-2">
            {hasChanges ? (
              <button type="button" onClick={() => setParams({ tab: 'publish' })} className="inline-flex items-center gap-1.5 rounded-full border border-accent-2/40 bg-accent-2/10 px-3 py-1 text-xs font-semibold text-accent-2 hover:bg-accent-2/20">
                <span className="h-1.5 w-1.5 rounded-full bg-accent-2" aria-hidden /> Unpublished changes
              </button>
            ) : (
              <span className="hidden rounded-full border border-success/30 bg-success/10 px-3 py-1 text-xs font-semibold text-success sm:inline">Up to date</span>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[210px_1fr]">
        <nav aria-label="Dashboard sections" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
          <ul className="flex gap-1 lg:sticky lg:top-20 lg:flex-col">
            {TABS.map((t) => {
              const Icon = t.icon
              const active = t.id === tab.id
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => setParams({ tab: t.id })}
                    aria-current={active ? 'page' : undefined}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                      active ? 'bg-accent-soft text-accent' : 'text-muted hover:bg-surface-2 hover:text-ink'
                    }`}
                  >
                    <Icon size={16} /> {t.label}
                    {t.id === 'publish' && hasChanges && <span className="ml-auto h-2 w-2 rounded-full bg-accent-2" aria-label="unpublished changes" />}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        <main className="min-w-0">{tab.render()}</main>
      </div>
    </div>
  )
}
