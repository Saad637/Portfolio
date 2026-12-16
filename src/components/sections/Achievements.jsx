import { ArrowUpRight, Award, Medal, Trophy } from 'lucide-react'
import Section from '../ui/Section'
import Reveal from '../ui/Reveal'

const ICONS = { Certification: Award, Competition: Trophy }

export default function Achievements({ items, index }) {
  return (
    <Section id="achievements" index={index} eyebrow="achievements" title="Certifications & achievements">
      <ul className="grid gap-4 sm:grid-cols-2">
        {items.map((a, i) => {
          const Icon = ICONS[a.kind] || Medal
          return (
            <Reveal as="li" key={a.id} delay={i * 0.04} className="flex gap-4 rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-accent/40">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <Icon size={18} aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[11px] tracking-wide text-accent-2 uppercase">{a.kind || 'Achievement'}</p>
                <h3 className="mt-0.5 font-bold text-ink">{a.title}</h3>
                <p className="mt-1 text-sm text-muted">
                  {a.issuer}
                  {a.issuer && a.date && ' · '}
                  {a.date}
                </p>
                {a.url && (
                  <a href={a.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">
                    View credential <ArrowUpRight size={14} />
                  </a>
                )}
              </div>
            </Reveal>
          )
        })}
      </ul>
    </Section>
  )
}
