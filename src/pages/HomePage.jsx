import { useEffect } from 'react'
import { Loader2, RefreshCw } from 'lucide-react'
import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import PreviewBanner from '../components/layout/PreviewBanner'
import Hero from '../components/sections/Hero'
import About from '../components/sections/About'
import Education from '../components/sections/Education'
import Skills from '../components/sections/Skills'
import Projects from '../components/sections/Projects'
import Experience from '../components/sections/Experience'
import Achievements from '../components/sections/Achievements'
import Resume from '../components/sections/Resume'
import Contact from '../components/sections/Contact'
import Button from '../components/ui/Button'
import { NAV_SECTIONS } from '../config/site'
import { usePortfolio } from '../hooks/usePortfolio'
import { isPlaceholder } from '../data/schema'

export default function HomePage() {
  const { data, status, loadError, reload } = usePortfolio()

  useEffect(() => {
    if (!data) return
    const { name, title } = data.profile
    if (name && !isPlaceholder(name)) document.title = `${name} · ${title || 'Portfolio'}`
  }, [data])

  if (status === 'loading' && !data) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted" role="status">
        <Loader2 className="mr-2 animate-spin" size={20} /> Loading portfolio…
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-lg font-semibold text-ink">The portfolio could not be loaded.</p>
        <p className="text-sm text-muted">{loadError}</p>
        <Button onClick={reload}>
          <RefreshCw size={16} /> Try again
        </Button>
      </div>
    )
  }

  const { profile } = data

  // A section only appears (in the page and the nav) when it has content.
  const show = {
    about: true,
    education: data.education.length > 0,
    skills: data.skills.length > 0,
    projects: true,
    experience: data.experience.length > 0,
    achievements: data.achievements.length > 0,
    resume: Boolean(profile.resume),
    contact: true,
  }
  const sections = NAV_SECTIONS.filter((s) => show[s.id])
  const indexOf = (id) => sections.findIndex((s) => s.id === id) + 1

  return (
    <>
      <Navbar name={profile.name} sections={sections} />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero profile={profile} />
        <About profile={profile} index={indexOf('about')} />
        {show.education && <Education items={data.education} index={indexOf('education')} />}
        {show.skills && <Skills groups={data.skills} index={indexOf('skills')} />}
        <Projects projects={data.projects} githubUsername={profile.githubUsername} index={indexOf('projects')} />
        {show.experience && <Experience items={data.experience} index={indexOf('experience')} />}
        {show.achievements && <Achievements items={data.achievements} index={indexOf('achievements')} />}
        {show.resume && <Resume resume={profile.resume} name={profile.name} index={indexOf('resume')} />}
        <Contact profile={profile} index={indexOf('contact')} />
      </main>
      <Footer profile={profile} updatedAt={data.updatedAt} />
      <PreviewBanner />
    </>
  )
}
