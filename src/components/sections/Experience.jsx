import { Briefcase, MapPin } from 'lucide-react'
import Section from '../ui/Section'
import Reveal from '../ui/Reveal'
import Badge from '../ui/Badge'

export default function Experience({ items, index }) {
  return (
    <Section id="experience" index={index} eyebrow="experience" title="Experience">
      <ol className="relative space-y-6 border-l border-line pl-6 sm:pl-8">
        {items.map((x, i) => (
          <Reveal as="li" key={x.id} delay={i * 0.05} className="relative">
            <span className="absolute top-1 -left-[2.05rem] flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-accent sm:-left-[2.55rem]">
              <Briefcase size={15} aria-hidden />
            </span>
            <div className="rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-accent/40 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-bold text-ink">{x.role}</h3>
                {(x.start || x.end) && (
                  <p className="font-mono text-xs text-muted">
                    {x.start}
                    {x.start && x.end && ' — '}
                    {x.end}
                  </p>
                )}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                <p className="font-medium text-accent">{x.org}</p>
                {x.type && <Badge>{x.type}</Badge>}
                {x.location && (
                  <span className="inline-flex items-center gap-1 text-xs text-muted">
                    <MapPin size={12} aria-hidden /> {x.location}
                  </span>
                )}
              </div>
              {x.points.length > 0 && (
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-muted">
                  {x.points.map((pt, j) => (
                    <li key={j} className="flex gap-2.5">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden />
                      {pt}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Reveal>
        ))}
      </ol>
    </Section>
  )
}
