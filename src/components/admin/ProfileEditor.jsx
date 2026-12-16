import { useEffect, useState } from 'react'
import { Plus, Save, Trash2 } from 'lucide-react'
import Panel from './Panel'
import SaveStatus from './SaveStatus'
import Button from '../ui/Button'
import Notice from '../ui/Notice'
import ImagePicker from '../ui/ImagePicker'
import { Select, TextArea, TextField } from '../ui/Field'
import { SOCIAL_PLATFORMS } from '../../config/site'
import { hasErrors, validateProfile } from '../../utils/validation'
import { usePortfolio } from '../../hooks/usePortfolio'
import { useSaveStatus } from '../../hooks/useSaveStatus'

/** Paragraphs are edited as one text box, separated by a blank line. */
const toText = (paragraphs) => paragraphs.join('\n\n')
const toParagraphs = (text) =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)

export default function ProfileEditor() {
  const { draft } = usePortfolio()
  const { status, save } = useSaveStatus()
  const [form, setForm] = useState(() => ({ ...draft.profile, aboutText: toText(draft.profile.about) }))
  const [errors, setErrors] = useState({})

  // If the draft changes elsewhere (import, discard, publish), reload the form.
  useEffect(() => {
    setForm({ ...draft.profile, aboutText: toText(draft.profile.about) })
  }, [draft.profile])

  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }
  const setSocial = (i, key, value) => {
    setForm((f) => ({ ...f, socials: f.socials.map((s, j) => (j === i ? { ...s, [key]: value } : s)) }))
    if (errors[`social-${i}`]) setErrors((e) => ({ ...e, [`social-${i}`]: undefined }))
  }

  function submit(e) {
    e?.preventDefault()
    const { aboutText, ...rest } = form
    const profile = {
      ...rest,
      ...Object.fromEntries(['name', 'title', 'tagline', 'location', 'email', 'phone', 'availability', 'githubUsername'].map((k) => [k, (rest[k] || '').trim()])),
      about: toParagraphs(aboutText),
      socials: rest.socials.map((s) => ({ ...s, url: s.url.trim() })).filter((s) => s.url),
    }
    const found = validateProfile(profile)
    setErrors(found)
    if (hasErrors(found)) return
    save((d) => ({ ...d, profile }), 'Profile saved to your draft')
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {hasErrors(errors) && <Notice tone="warning" title="Some fields need attention before saving." />}

      <Panel title="Basics" description="Shown at the top of your portfolio.">
        <div className="grid gap-6 md:grid-cols-[200px_1fr]">
          <ImagePicker label="Profile photo" value={form.photo} onChange={set('photo')} aspect="aspect-[4/5]" maxWidth={800} hint="A clear, friendly headshot." />
          <div className="grid content-start gap-4 sm:grid-cols-2">
            <TextField label="Full name" required value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" />
            <TextField label="Professional title" required value={form.title} onChange={set('title')} error={errors.title} placeholder="CS Student · Frontend Developer" />
            <TextField className="sm:col-span-2" label="Short introduction" value={form.tagline} onChange={set('tagline')} placeholder="One sentence about what you build." maxLength={200} />
            <TextField label="Location" value={form.location} onChange={set('location')} placeholder="Lahore, Pakistan" />
            <TextField label="Availability" value={form.availability} onChange={set('availability')} placeholder="Open to internships" />
          </div>
        </div>
      </Panel>

      <Panel title="About me">
        <TextArea label="About Me description" value={form.aboutText} onChange={set('aboutText')} rows={8} hint="Leave an empty line between paragraphs." />
      </Panel>

      <Panel title="Contact & social links">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Email" type="email" value={form.email} onChange={set('email')} error={errors.email} hint="Needed for the contact form." />
          <TextField label="Phone" type="tel" value={form.phone} onChange={set('phone')} error={errors.phone} hint="Optional. It will be public." />
          <TextField label="GitHub username" value={form.githubUsername} onChange={set('githubUsername')} error={errors.githubUsername} hint="Shows your GitHub profile and repositories." placeholder="octocat" />
        </div>

        <div className="mt-6 space-y-3">
          <p className="label">Social profiles</p>
          {form.socials.map((s, i) => (
            <div key={i} className="flex items-start gap-2">
              <Select className="w-40 shrink-0" value={s.platform} onChange={(v) => setSocial(i, 'platform', v)} options={SOCIAL_PLATFORMS.map((p) => ({ value: p.id, label: p.label }))} aria-label={`Platform for link ${i + 1}`} />
              <TextField className="flex-1" type="url" value={s.url} onChange={(v) => setSocial(i, 'url', v)} error={errors[`social-${i}`]} placeholder="https://" aria-label={`URL for link ${i + 1}`} />
              <button type="button" onClick={() => setForm((f) => ({ ...f, socials: f.socials.filter((_, j) => j !== i) }))} className="mt-1 rounded-lg p-2 text-muted hover:bg-danger/10 hover:text-danger" aria-label={`Remove link ${i + 1}`}>
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          <Button variant="secondary" size="sm" onClick={() => setForm((f) => ({ ...f, socials: [...f.socials, { platform: 'linkedin', url: '' }] }))}>
            <Plus size={14} /> Add link
          </Button>
        </div>
      </Panel>

      <div className="sticky bottom-0 z-10 -mx-1 flex items-center justify-end gap-4 rounded-xl border border-line bg-surface/95 px-4 py-3 backdrop-blur">
        <SaveStatus status={status} />
        <Button type="submit">
          <Save size={16} /> Save profile
        </Button>
      </div>
    </form>
  )
}
