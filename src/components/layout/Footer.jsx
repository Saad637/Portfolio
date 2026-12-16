import { Link } from 'react-router-dom'
import { ArrowUp, LayoutDashboard } from 'lucide-react'
import { SocialIcon } from '../ui/Icons'
import { scrollToSection } from '../../utils/scroll'

export default function Footer({ profile, updatedAt }) {
  const socials = profile.socials.filter((s) => s.url)
  const year = new Date().getFullYear()
  const name = profile.name && !/^\[/.test(profile.name) ? profile.name : 'Portfolio'

  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-muted sm:flex-row sm:px-8">
        <div className="text-center sm:text-left">
          <p>
            © {year} {name}. Built with React and deployed on GitHub Pages.
          </p>
          {updatedAt && (
            <p className="mt-1 font-mono text-xs">
              last updated {new Date(updatedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {socials.map((s) => (
            <a key={s.platform + s.url} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.platform} className="rounded-lg p-2 transition-colors hover:bg-surface-2 hover:text-accent">
              <SocialIcon platform={s.platform} />
            </a>
          ))}
          {/* Preview builds only: the host cannot open /admin from the address bar. */}
          {import.meta.env.VITE_ROUTER === 'hash' && (
            <Link to="/admin" className="ml-2 inline-flex items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold hover:border-accent/60 hover:text-accent">
              <LayoutDashboard size={14} /> Dashboard
            </Link>
          )}
          <a href="#top" onClick={(e) => scrollToSection('top', e)} className="ml-2 inline-flex items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold hover:border-accent/60 hover:text-accent">
            <ArrowUp size={14} /> Top
          </a>
        </div>
      </div>
    </footer>
  )
}
