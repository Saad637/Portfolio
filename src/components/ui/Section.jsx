import Reveal from './Reveal'

/**
 * Wrapper for every public section: consistent spacing, an anchor id for the
 * nav, and a numbered heading like "03 / skills" for a notebook-style rhythm.
 */
export default function Section({ id, index, eyebrow, title, intro, children, className = '' }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-20 py-20 sm:py-24 ${className}`}>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="mb-10 max-w-2xl">
          <p className="mb-3 font-mono text-xs tracking-wide text-accent">
            <span className="text-muted">{String(index).padStart(2, '0')} /</span> {eyebrow}
          </p>
          <h2 id={`${id}-title`} className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {title}
          </h2>
          {intro && <p className="mt-3 text-base leading-relaxed text-muted">{intro}</p>}
        </Reveal>
        {children}
      </div>
    </section>
  )
}
