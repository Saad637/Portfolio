import { GraduationCap } from 'lucide-react'
import Section from '../ui/Section'
import Reveal from '../ui/Reveal'

export default function Education({ items, index }) {
  return (
    <Section id="education" index={index} eyebrow="education" title="Education">
      <ol className="relative space-y-6 border-l border-line pl-6 sm:pl-8">
        {items.map((e, i) => (
          <Reveal as="li" key={e.id} delay={i * 0.05} className="relative">
            <span className="absolute top-1 -left-[2.05rem] flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-accent sm:-left-[2.55rem]">
              <GraduationCap size={15} aria-hidden />
            </span>
            <div className="rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-accent/40 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-bold text-ink">{e.degree}</h3>
                {(e.start || e.end) && (
                  <p className="font-mono text-xs text-muted">
                    {e.start}
                    {e.start && e.end && ' — '}
                    {e.end}
                  </p>
                )}
              </div>
              <p className="mt-1 font-medium text-accent">{e.institution}</p>
              {e.grade && <p className="mt-2 text-sm text-ink">CGPA / Grade: {e.grade}</p>}
              {e.details && <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-muted">{e.details}</p>}
            </div>
          </Reveal>
        ))}
      </ol>
    </Section>
  )
}
