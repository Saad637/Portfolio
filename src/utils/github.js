/**
 * Read-only GitHub REST API helpers used by the public site.
 *
 * - No token is ever used here. Visitors call the public API directly.
 * - The unauthenticated limit is 60 requests/hour per IP, so responses are
 *   cached in sessionStorage (see GITHUB_CACHE_TTL_MS).
 * - Every failure becomes a GitHubError with a `kind` the UI can explain:
 *   "rate-limit" | "not-found" | "network" | "auth" | "unknown".
 */
import { GITHUB_CACHE_TTL_MS, STORAGE_KEYS } from '../config/site'
import { readJSON, writeJSON } from './storage'

const API = 'https://api.github.com'

export class GitHubError extends Error {
  constructor(message, kind, status = 0, resetAt = null) {
    super(message)
    this.name = 'GitHubError'
    this.kind = kind
    this.status = status
    this.resetAt = resetAt
  }
}

export function describeGitHubError(err) {
  if (!(err instanceof GitHubError)) return 'Something went wrong while contacting GitHub.'
  switch (err.kind) {
    case 'rate-limit': {
      const when = err.resetAt ? ` Try again after ${err.resetAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.` : ''
      return `GitHub's hourly request limit was reached.${when}`
    }
    case 'not-found':
      return 'GitHub could not find this. It may be private, renamed or deleted.'
    case 'network':
      return 'GitHub could not be reached. Check your internet connection.'
    case 'auth':
      return 'GitHub rejected the access token. It may be wrong, expired or missing permissions.'
    default:
      return err.message || 'GitHub returned an unexpected error.'
  }
}

export async function githubRequest(path, { token, method = 'GET', body, useCache = true } = {}) {
  const cacheable = method === 'GET' && !token && useCache
  const cacheKey = STORAGE_KEYS.ghCache + path

  if (cacheable) {
    const cached = readJSON(cacheKey, null, 'session')
    if (cached && Date.now() - cached.time < GITHUB_CACHE_TTL_MS) return cached.data
  }

  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  }
  if (token) headers.Authorization = `Bearer ${token}`
  if (body) headers['Content-Type'] = 'application/json'

  let res
  try {
    res = await fetch(`${API}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined })
  } catch {
    throw new GitHubError('Network error', 'network')
  }

  if (!res.ok) {
    const remaining = res.headers.get('x-ratelimit-remaining')
    const reset = res.headers.get('x-ratelimit-reset')
    if (res.status === 429 || (res.status === 403 && remaining === '0')) {
      throw new GitHubError('Rate limit reached', 'rate-limit', res.status, reset ? new Date(Number(reset) * 1000) : null)
    }
    if (res.status === 404) throw new GitHubError('Not found', 'not-found', 404)
    if (res.status === 401 || res.status === 403) throw new GitHubError('Not authorized', 'auth', res.status)
    let message = `GitHub error ${res.status}`
    try {
      const data = await res.json()
      if (data?.message) message = data.message
    } catch {
      /* ignore */
    }
    throw new GitHubError(message, 'unknown', res.status)
  }

  const data = res.status === 204 ? null : await res.json()
  if (cacheable) {
    try {
      writeJSON(cacheKey, { time: Date.now(), data }, 'session')
    } catch {
      /* cache is optional */
    }
  }
  return data
}

/** Keeps only the fields the site needs (smaller cache, simpler components). */
export function pickRepo(r) {
  return {
    fullName: r.full_name,
    name: r.name,
    owner: r.owner?.login || '',
    description: r.description || '',
    language: r.language || '',
    stars: r.stargazers_count || 0,
    forks: r.forks_count || 0,
    url: r.html_url,
    homepage: r.homepage || '',
    topics: r.topics || [],
    fork: Boolean(r.fork),
    archived: Boolean(r.archived),
    updatedAt: r.pushed_at || r.updated_at,
  }
}

export async function getUser(username) {
  const u = await githubRequest(`/users/${encodeURIComponent(username)}`)
  return {
    login: u.login,
    name: u.name || '',
    avatar: u.avatar_url,
    bio: u.bio || '',
    url: u.html_url,
    publicRepos: u.public_repos || 0,
    followers: u.followers || 0,
  }
}

export async function getUserRepos(username) {
  const repos = await githubRequest(`/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=100&type=owner`)
  return repos.map(pickRepo)
}

export async function getRepo(owner, repo) {
  const r = await githubRequest(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`)
  return pickRepo(r)
}
