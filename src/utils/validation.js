/**
 * Validation helpers shared by the dashboard forms and the publish step.
 * Each validateX function returns an object of { fieldName: 'error message' }.
 * An empty object means the data is valid.
 */

export function isValidUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return false
  try {
    const url = new URL(value.trim())
    return (url.protocol === 'http:' || url.protocol === 'https:') && Boolean(url.hostname.includes('.') || url.hostname === 'localhost')
  } catch {
    return false
  }
}

export function isValidEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
}

const GITHUB_NAME = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/
const REPO_NAME = /^[A-Za-z0-9._-]{1,100}$/

export function isValidGithubUsername(value) {
  return typeof value === 'string' && GITHUB_NAME.test(value.trim())
}

/**
 * Accepts "owner/repo", "https://github.com/owner/repo" (with or without .git,
 * trailing slash or extra path) and returns { owner, repo } or null.
 */
export function parseRepo(input) {
  if (typeof input !== 'string') return null
  let value = input.trim()
  if (!value) return null

  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value)
      if (url.hostname !== 'github.com' && url.hostname !== 'www.github.com') return null
      value = url.pathname.replace(/^\/+/, '')
    } catch {
      return null
    }
  }

  const [owner, repoRaw] = value.split('/')
  const repo = (repoRaw || '').replace(/\.git$/i, '')
  if (!owner || !repo || !GITHUB_NAME.test(owner) || !REPO_NAME.test(repo)) return null
  return { owner, repo }
}

export function repoUrl(input) {
  const parsed = parseRepo(input)
  return parsed ? `https://github.com/${parsed.owner}/${parsed.repo}` : ''
}

function optionalUrl(errors, field, value, label) {
  if (value && String(value).trim() && !isValidUrl(value)) {
    errors[field] = `${label} must be a full link starting with https://`
  }
}

export function validateProject(project) {
  const errors = {}
  if (!project.title?.trim()) errors.title = 'Title is required'
  else if (project.title.trim().length > 80) errors.title = 'Keep the title under 80 characters'
  if (!project.summary?.trim()) errors.summary = 'A one-line summary is required'
  else if (project.summary.trim().length > 160) errors.summary = 'Keep the summary under 160 characters'
  if (!project.category?.trim()) errors.category = 'Choose a category'
  if (project.repo?.trim() && !parseRepo(project.repo)) {
    errors.repo = 'Use "username/repository" or a github.com repository link'
  }
  optionalUrl(errors, 'demoUrl', project.demoUrl, 'Live demo URL')
  return errors
}

export function validateProfile(profile) {
  const errors = {}
  if (!profile.name?.trim()) errors.name = 'Full name is required'
  if (!profile.title?.trim()) errors.title = 'Professional title is required'
  if (profile.email?.trim() && !isValidEmail(profile.email)) errors.email = 'Enter a valid email address'
  if (profile.phone?.trim() && !/^[+()\d\s-]{7,20}$/.test(profile.phone.trim())) {
    errors.phone = 'Use digits, spaces, +, - or brackets only'
  }
  if (profile.githubUsername?.trim() && !isValidGithubUsername(profile.githubUsername)) {
    errors.githubUsername = 'That is not a valid GitHub username'
  }
  if (profile.resume && !profile.resume.startsWith('data:') && !profile.resume.startsWith('uploads/')) {
    optionalUrl(errors, 'resume', profile.resume, 'Resume link')
  }
  ;(profile.socials || []).forEach((s, i) => {
    if (s.url?.trim() && !isValidUrl(s.url)) errors[`social-${i}`] = 'Must be a full link starting with https://'
  })
  return errors
}

/**
 * Generic validator driven by a field schema (used by the education,
 * experience and achievements editors).
 */
export function validateBySchema(item, fields) {
  const errors = {}
  for (const field of fields) {
    const value = item[field.name]
    const empty = Array.isArray(value) ? value.length === 0 : !String(value ?? '').trim()
    if (field.required && empty) errors[field.name] = `${field.label} is required`
    if (field.type === 'url' && !empty) optionalUrl(errors, field.name, value, field.label)
  }
  return errors
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0
}
