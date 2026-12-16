import { Mail, MapPin, Sparkles } from 'lucide-react'
import Section from '../ui/Section'
import Reveal from '../ui/Reveal'
import GitHubCard from './GitHubCard'

export default function About({ profile, index }) {
  return (
    <Section id="about" index={index} eyebrow="about" title="A bit about me">
      <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <Reveal className="space-y-5 text-base leading-relaxed text-muted sm:text-lg">
          {profile.about.length ? profile.about.map((p, i) => <p key={i}>{p}</p>) : <p>Add an About Me description from the dashboard.</p>}
        </Reveal>

        <Reveal delay={0.1} className="space-y-4">
          <ul className="space-y-3 rounded-2xl border border-line bg-surface p-5 text-sm">
            {profile.location && (
              <li className="flex items-center gap-3 text-ink">
                <MapPin size={16} className="text-accent" aria-hidden /> {profile.location}
              </li>
            )}
            {profile.availability && (
              <li className="flex items-center gap-3 text-ink">
                <Sparkles size={16} className="text-accent" aria-hidden /> {profile.availability}
              </li>
            )}
            {profile.email && (
              <li className="flex items-center gap-3">
                <Mail size={16} className="text-accent" aria-hidden />
                <a href={`mailto:${profile.email}`} className="text-ink hover:text-accent hover:underline">
                  {profile.email}
                </a>
              </li>
            )}
          </ul>
          <GitHubCard username={profile.githubUsername} />
        </Reveal>
      </div>
    </Section>
  )
}
