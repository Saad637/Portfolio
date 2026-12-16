import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import ThemeToggle from './ThemeToggle'
import { useActiveSection } from '../../hooks/useActiveSection'
import { initials, scrollToSection } from '../../utils/scroll'

export default function Navbar({ name, sections }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const active = useActiveSection(sections.map((s) => s.id))

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  // On phones, closing the menu and starting a smooth scroll at the same moment
  // makes the browser cancel the scroll. So when the menu is open we remember
  // the target, close the menu, and scroll once its closing animation ends.
  const pendingTarget = useRef(null)
  const go = (id) => (e) => {
    e.preventDefault()
    if (open) {
      pendingTarget.current = id
      setOpen(false)
    } else {
      scrollToSection(id)
    }
  }
  const scrollAfterMenuCloses = () => {
    const id = pendingTarget.current
    pendingTarget.current = null
    if (id) scrollToSection(id)
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled || open ? 'border-b border-line bg-bg/85 backdrop-blur-md' : 'border-b border-transparent'
      }`}
    >
      <a href="#main" onClick={go('main')} className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-ink">
        Skip to content
      </a>
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8" aria-label="Main">
        <a href="#top" onClick={go('top')} className="group flex items-center gap-2.5" aria-label="Back to top">
          <span className="flex h-9 min-w-9 items-center justify-center rounded-lg border border-accent/40 bg-accent-soft px-1.5 font-mono text-sm font-bold text-accent transition-colors group-hover:bg-accent group-hover:text-accent-ink">
            {initials(name)}
          </span>
          <span className="hidden text-sm font-bold text-ink sm:block">{name && !/^\[/.test(name) ? name : 'Portfolio'}</span>
        </a>

        <div className="hidden items-center gap-1 lg:flex">
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              onClick={go(s.id)}
              aria-current={active === s.id ? 'true' : undefined}
              className={`relative rounded-md px-3 py-2 text-sm font-medium transition-colors ${active === s.id ? 'text-accent' : 'text-muted hover:text-ink'}`}
            >
              {s.label}
              {active === s.id && <motion.span layoutId="nav-underline" className="absolute inset-x-3 -bottom-px h-px bg-accent" />}
            </a>
          ))}
          <ThemeToggle className="ml-2" />
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      <AnimatePresence onExitComplete={scrollAfterMenuCloses}>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="overflow-hidden border-t border-line lg:hidden"
          >
            <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-1 px-5 py-4 sm:px-8">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} onClick={go(s.id)} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-surface-2">
                    <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, '0')}</span>
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
