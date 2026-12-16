import Section from '../ui/Section'
import Reveal from '../ui/Reveal'
import Badge from '../ui/Badge'

export default function Skills({ groups, index }) {
  return (
    <Section id="skills" index={index} eyebrow="skills" title="Technical skills" intro="The languages, frameworks and tools I work with.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((g, i) => (
          <Reveal key={g.id} delay={i * 0.05} className="rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-accent/40">
            <h3 className="mb-4 flex items-center justify-between text-sm font-bold text-ink">
              {g.category}
              <span className="font-mono text-xs font-normal text-muted">{g.items.length}</span>
            </h3>
            <ul className="flex flex-wrap gap-2">
              {g.items.map((skill) => (
                <li key={skill}>
                  <Badge mono className="px-2.5 py-1 text-[13px] transition-colors hover:border-accent/40 hover:text-accent">
                    {skill}
                  </Badge>
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
