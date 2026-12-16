import { useState } from 'react'
import { Mail, MapPin, Phone, Send } from 'lucide-react'
import Section from '../ui/Section'
import Reveal from '../ui/Reveal'
import Button from '../ui/Button'
import { TextArea, TextField } from '../ui/Field'
import { SocialIcon } from '../ui/Icons'
import { SOCIAL_PLATFORMS } from '../../config/site'
import { hasErrors, isValidEmail } from '../../utils/validation'

/**
 * GitHub Pages has no server, so the form does not send mail itself. It
 * validates the message and opens the visitor's email app with everything
 * filled in. (See README for adding a form service such as Formspree.)
 */
export default function Contact({ profile, index }) {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  const socials = profile.socials.filter((s) => s.url)

  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  function submit(e) {
    e.preventDefault()
    const next = {}
    if (!form.name.trim()) next.name = 'Please enter your name'
    if (!isValidEmail(form.email)) next.email = 'Please enter a valid email address'
    if (form.message.trim().length < 10) next.message = 'Please write at least a short message (10+ characters)'
    setErrors(next)
    if (hasErrors(next)) return

    const subject = encodeURIComponent(`Portfolio contact from ${form.name.trim()}`)
    const body = encodeURIComponent(`${form.message.trim()}\n\n— ${form.name.trim()} (${form.email.trim()})`)
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`
    setSent(true)
  }

  return (
    <Section id="contact" index={index} eyebrow="contact" title="Let's talk" intro="Have an internship, project or question? I'd be glad to hear from you.">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <Reveal className="space-y-3">
          {profile.email && (
            <a href={`mailto:${profile.email}`} className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-accent/50">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <Mail size={18} aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-xs text-muted">Email</span>
                <span className="block truncate font-semibold text-ink">{profile.email}</span>
              </span>
            </a>
          )}
          {profile.phone && (
            <a href={`tel:${profile.phone.replace(/[^\d+]/g, '')}`} className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-accent/50">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <Phone size={18} aria-hidden />
              </span>
              <span>
                <span className="block text-xs text-muted">Phone</span>
                <span className="block font-semibold text-ink">{profile.phone}</span>
              </span>
            </a>
          )}
          {profile.location && (
            <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <MapPin size={18} aria-hidden />
              </span>
              <span>
                <span className="block text-xs text-muted">Location</span>
                <span className="block font-semibold text-ink">{profile.location}</span>
              </span>
            </div>
          )}
          {socials.length > 0 && (
            <ul className="flex flex-wrap gap-2 pt-2">
              {socials.map((s) => (
                <li key={s.platform + s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink transition-colors hover:border-accent/50 hover:text-accent">
                    <SocialIcon platform={s.platform} size={16} />
                    {SOCIAL_PLATFORMS.find((p) => p.id === s.platform)?.label || 'Link'}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </Reveal>

        <Reveal delay={0.1}>
          {profile.email ? (
            <form onSubmit={submit} noValidate className="space-y-4 rounded-2xl border border-line bg-surface p-5 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Your name" required value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" />
                <TextField label="Your email" required type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
              </div>
              <TextArea label="Message" required rows={5} value={form.message} onChange={set('message')} error={errors.message} />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-muted">{sent ? 'Your email app should now be open with the message ready to send.' : 'This opens your email app with the message filled in.'}</p>
                <Button type="submit">
                  <Send size={16} /> Send message
                </Button>
              </div>
            </form>
          ) : (
            <p className="rounded-2xl border border-dashed border-line p-8 text-center text-muted">Add your email address in the dashboard to enable the contact form.</p>
          )}
        </Reveal>
      </div>
    </Section>
  )
}
