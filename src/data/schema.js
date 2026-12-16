/**
 * The shape of all portfolio content. normalizePortfolio() fills in anything
 * missing, so an older or hand-edited JSON file can never crash the site.
 */
import { createId } from '../utils/id'
import { MAX_PROJECT_IMAGES } from '../config/site'

export const DEFAULT_CATEGORIES = ['Web', 'Mobile', 'AI / ML', 'Systems', 'Game', 'Other']

export const emptyProfile = {
  name: '',
  title: '',
  photo: '',
  tagline: '',
  about: [],
  location: '',
  email: '',
  phone: '',
  availability: '',
  githubUsername: '',
  resume: '',
  socials: [],
}

export const emptyProject = () => ({
  id: createId('proj'),
  title: '',
  summary: '',
  description: '',
  category: 'Web',
  tags: [],
  repo: '',
  demoUrl: '',
  images: [], // screenshots; the first one is the cover shown on the card
  featured: false,
})

// Field definitions for the simple list sections. The dashboard builds its
// forms from these, and the validator checks them, so a new field only needs
// to be added here.
export const SECTION_FIELDS = {
  education: [
    { name: 'institution', label: 'Institution', required: true },
    { name: 'degree', label: 'Degree / Program', required: true },
    { name: 'start', label: 'Start', placeholder: '2023', half: true },
    { name: 'end', label: 'End', placeholder: 'Present', half: true },
    { name: 'grade', label: 'CGPA / Grade', placeholder: 'Optional' },
    { name: 'details', label: 'Details', type: 'textarea', placeholder: 'Relevant coursework, honours ...' },
  ],
  experience: [
    { name: 'role', label: 'Role', required: true },
    { name: 'org', label: 'Organization', required: true },
    { name: 'type', label: 'Type', type: 'select', options: ['Internship', 'Part-time', 'Freelance', 'Volunteer', 'Society / Club', 'Teaching Assistant', 'Full-time'] },
    { name: 'location', label: 'Location', placeholder: 'City or Remote' },
    { name: 'start', label: 'Start', placeholder: 'Jun 2025', half: true },
    { name: 'end', label: 'End', placeholder: 'Aug 2025', half: true },
    { name: 'points', label: 'What you did (one point per line)', type: 'lines' },
  ],
  achievements: [
    { name: 'title', label: 'Title', required: true },
    { name: 'kind', label: 'Type', type: 'select', options: ['Certification', 'Achievement', 'Competition', 'Scholarship'] },
    { name: 'issuer', label: 'Issued by', placeholder: 'Organization or event' },
    { name: 'date', label: 'Date', placeholder: 'Mar 2025' },
    { name: 'url', label: 'Credential / proof link', type: 'url', placeholder: 'https://' },
  ],
  skills: [
    { name: 'category', label: 'Category', required: true, placeholder: 'Languages' },
    { name: 'items', label: 'Skills (comma separated)', type: 'tags', required: true },
  ],
}

const str = (v) => (typeof v === 'string' ? v : v == null ? '' : String(v))
const arr = (v) => (Array.isArray(v) ? v : [])

function normalizeList(list, prefix, fields) {
  return arr(list)
    .filter((item) => item && typeof item === 'object')
    .map((item) => {
      const out = { id: str(item.id) || createId(prefix) }
      for (const f of fields) {
        out[f.name] = f.type === 'lines' || f.type === 'tags' ? arr(item[f.name]).map(str).filter(Boolean) : str(item[f.name])
      }
      return out
    })
}

export function normalizePortfolio(raw) {
  const data = raw && typeof raw === 'object' ? raw : {}
  const p = data.profile && typeof data.profile === 'object' ? data.profile : {}

  return {
    version: 1,
    updatedAt: data.updatedAt || null,
    profile: {
      ...emptyProfile,
      ...Object.fromEntries(Object.keys(emptyProfile).map((k) => [k, k === 'about' || k === 'socials' ? p[k] : str(p[k])])),
      about: arr(p.about).map(str).filter(Boolean),
      socials: arr(p.socials)
        .filter((s) => s && typeof s === 'object')
        .map((s) => ({ platform: str(s.platform) || 'other', url: str(s.url) })),
    },
    education: normalizeList(data.education, 'edu', SECTION_FIELDS.education),
    experience: normalizeList(data.experience, 'exp', SECTION_FIELDS.experience),
    achievements: normalizeList(data.achievements, 'ach', SECTION_FIELDS.achievements),
    skills: normalizeList(data.skills, 'skill', SECTION_FIELDS.skills),
    projects: arr(data.projects)
      .filter((pr) => pr && typeof pr === 'object')
      .map((pr) => ({
        ...emptyProject(),
        id: str(pr.id) || createId('proj'),
        title: str(pr.title),
        summary: str(pr.summary),
        description: str(pr.description),
        category: str(pr.category) || 'Other',
        tags: arr(pr.tags).map(str).filter(Boolean),
        repo: str(pr.repo),
        demoUrl: str(pr.demoUrl),
        // Older data had a single "image"; it becomes the first screenshot.
        images: (arr(pr.images).length ? arr(pr.images) : [pr.image]).map(str).filter(Boolean).slice(0, MAX_PROJECT_IMAGES),
        featured: Boolean(pr.featured),
      })),
    categories: arr(data.categories).length ? arr(data.categories).map(str) : [...DEFAULT_CATEGORIES],
  }
}

/** True when a value is still one of the "[...]" template placeholders. */
export function isPlaceholder(value) {
  return typeof value === 'string' && /^\[.*\]$/s.test(value.trim())
}
