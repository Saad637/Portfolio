import { motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, FileText, MapPin } from 'lucide-react'
import Button from '../ui/Button'
import { SocialIcon } from '../ui/Icons'
import { assetUrl } from '../../utils/assets'
import { initials, scrollToSection } from '../../utils/scroll'
import { useGitHubUser } from '../../hooks/useGitHub'

export default function Hero({ profile }) {
  const reduce = useReducedMotion()
  const socials = profile.socials.filter((s) => s.url)
  const { data: gh } = useGitHubUser(profile.githubUsername)

  const fade = (delay) =>
    reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] } }

  return (
    <section id="top" tabIndex={-1} className="relative overflow-hidden pt-28 pb-16 outline-none sm:pt-36 sm:pb-24">
      {/* Background: faint grid that fades out, plus one soft accent glow. */}
      <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,black,transparent)]" />
      <div aria-hidden className="pointer-events-none absolute -top-40 right-[-10%] h-[28rem] w-[28rem] rounded-full bg-accent/10 blur-3xl" />

      {/*
        One grid for every screen size, so the photo always sits beside the name.
          phone/tablet:  [ status pill        ]      desktop:  [ pill  ][       ]
                         [ name + title][photo]                [ name  ][ photo ]
                         [ intro + buttons    ]                [ intro ][       ]
      */}
      <div className="relative mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-6 px-5 sm:gap-x-8 sm:px-8 lg:grid-cols-[1.35fr_1fr] lg:gap-x-12 lg:gap-y-0">
        <motion.p
          {...fade(0)}
          className="col-span-2 inline-flex items-center gap-2 justify-self-start rounded-full border border-line bg-surface/70 px-3 py-1 font-mono text-xs text-muted lg:col-span-1 lg:col-start-1 lg:row-start-1 lg:mb-5 lg:self-end"
        >
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
          </span>
          {profile.availability || 'Hello, world'}
        </motion.p>

        <div className="col-start-1 row-start-2 min-w-0">
          <motion.h1 {...fade(0.05)} className="text-[2rem] leading-[1.05] font-extrabold tracking-tight text-ink sm:text-5xl lg:text-6xl">
            Hi, I&apos;m <span className="text-accent">{profile.name || '[Your Name]'}</span>.
          </motion.h1>

          <motion.p {...fade(0.12)} className="mt-3 font-mono text-[13px] leading-snug text-accent-2 sm:mt-4 sm:text-base">
            {profile.title}
          </motion.p>
        </div>

        <motion.div
          {...fade(0.15)}
          className="col-start-2 row-start-2 w-[7.5rem] self-center sm:w-48 lg:row-span-3 lg:row-start-1 lg:w-full lg:max-w-sm lg:justify-self-end"
        >
          <div className="relative">
            <div aria-hidden className="absolute -inset-1.5 rounded-[1.25rem] border border-dashed border-line sm:-inset-2.5 lg:-inset-3 lg:rounded-[1.75rem]" />
            <div className="relative overflow-hidden rounded-2xl border border-line bg-surface shadow-xl shadow-black/5 lg:rounded-3xl">
              <div className="aspect-[4/5] bg-surface-2">
                {profile.photo ? (
                  <img src={assetUrl(profile.photo)} alt={`Portrait of ${profile.name}`} className="h-full w-full object-cover" fetchpriority="high" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-mono text-3xl font-bold text-accent/60 lg:text-6xl">{initials(profile.name)}</div>
                )}
              </div>
              <dl className="hidden grid-cols-2 divide-x divide-line border-t border-line text-sm lg:grid">
                <div className="px-4 py-3">
                  <dt className="font-mono text-[11px] text-muted uppercase">based in</dt>
                  <dd className="mt-0.5 flex items-center gap-1 font-semibold text-ink">
                    <MapPin size={13} className="text-accent" aria-hidden /> <span className="truncate">{profile.location || '—'}</span>
                  </dd>
                </div>
                <div className="px-4 py-3">
                  <dt className="font-mono text-[11px] text-muted uppercase">public repos</dt>
                  <dd className="mt-0.5 font-semibold text-ink">{gh ? gh.publicRepos : '—'}</dd>
                </div>
              </dl>
            </div>
          </div>
        </motion.div>

        <div className="col-span-2 row-start-3 lg:col-span-1 lg:col-start-1 lg:mt-5">
          {profile.tagline && (
            <motion.p {...fade(0.18)} className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              {profile.tagline}
            </motion.p>
          )}

          <motion.div {...fade(0.24)} className="mt-7 flex flex-wrap items-center gap-3 sm:mt-8">
            <Button size="lg" href="#projects" external={false} onClick={(e) => scrollToSection('projects', e)}>
              View my projects <ArrowDown size={18} />
            </Button>
            {profile.resume && (
              <Button size="lg" variant="secondary" href={assetUrl(profile.resume)} external>
                <FileText size={18} /> Resume
              </Button>
            )}
          </motion.div>

          {socials.length > 0 && (
            <motion.ul {...fade(0.3)} className="mt-6 flex items-center gap-1 sm:mt-8" aria-label="Social profiles">
              {socials.map((s) => (
                <li key={s.platform + s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.platform} className="inline-flex rounded-lg p-2.5 text-muted transition-colors hover:bg-surface-2 hover:text-accent">
                    <SocialIcon platform={s.platform} size={20} />
                  </a>
                </li>
              ))}
            </motion.ul>
          )}
        </div>
      </div>
    </section>
  )
}
