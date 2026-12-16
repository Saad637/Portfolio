import { describe, expect, it, vi } from 'vitest'
import { isValidEmail, isValidUrl, parseRepo, repoUrl, validateProfile, validateProject, validateBySchema } from '../utils/validation'
import { normalizePortfolio, isPlaceholder, SECTION_FIELDS } from '../data/schema'
import { githubRequest, GitHubError, describeGitHubError } from '../utils/github'
import { countPendingFiles, parseDataUrl, publishPortfolio } from '../utils/publish'
import { writeJSON, StorageFullError } from '../utils/storage'
import { assetUrl } from '../utils/assets'
import published from '../../public/data/portfolio.json'

describe('validation', () => {
  it('accepts only full http(s) URLs', () => {
    expect(isValidUrl('https://example.com')).toBe(true)
    expect(isValidUrl('http://my-app.vercel.app/path?x=1')).toBe(true)
    expect(isValidUrl('example.com')).toBe(false)
    expect(isValidUrl('javascript:alert(1)')).toBe(false)
    expect(isValidUrl('ftp://example.com')).toBe(false)
    expect(isValidUrl('https://nohost')).toBe(false)
    expect(isValidUrl('')).toBe(false)
  })

  it('validates emails', () => {
    expect(isValidEmail('student@uni.edu.pk')).toBe(true)
    expect(isValidEmail('bad@')).toBe(false)
    expect(isValidEmail('a b@c.com')).toBe(false)
  })

  it('parses repository references', () => {
    expect(parseRepo('octocat/Hello-World')).toEqual({ owner: 'octocat', repo: 'Hello-World' })
    expect(parseRepo('https://github.com/octocat/Hello-World.git')).toEqual({ owner: 'octocat', repo: 'Hello-World' })
    expect(parseRepo('https://github.com/octocat/Hello-World/tree/main/src')).toEqual({ owner: 'octocat', repo: 'Hello-World' })
    expect(parseRepo('https://gitlab.com/a/b')).toBeNull()
    expect(parseRepo('just-a-name')).toBeNull()
    expect(parseRepo('bad owner/repo')).toBeNull()
    expect(repoUrl('octocat/x')).toBe('https://github.com/octocat/x')
  })

  it('validates required project fields and URLs', () => {
    const errors = validateProject({ title: '', summary: '', category: '', repo: 'nope', demoUrl: 'not a url' })
    expect(Object.keys(errors).sort()).toEqual(['category', 'demoUrl', 'repo', 'summary', 'title'])
    expect(validateProject({ title: 'App', summary: 'Does a thing', category: 'Web', repo: 'me/app', demoUrl: 'https://me.github.io/app' })).toEqual({})
  })

  it('validates profile fields', () => {
    const errors = validateProfile({ name: '', title: 'x', email: 'nope', githubUsername: '-bad name', socials: [{ platform: 'github', url: 'github.com/me' }] })
    expect(errors).toHaveProperty('name')
    expect(errors).toHaveProperty('email')
    expect(errors).toHaveProperty('githubUsername')
    expect(errors).toHaveProperty('social-0')
    expect(validateProfile({ name: 'A', title: 'B', resume: 'uploads/x.pdf', socials: [] })).toEqual({})
  })

  it('validates schema-driven sections', () => {
    expect(validateBySchema({ title: '', url: 'x' }, SECTION_FIELDS.achievements)).toEqual({
      title: 'Title is required',
      url: 'Credential / proof link must be a full link starting with https://',
    })
    expect(validateBySchema({ category: 'Langs', items: [] }, SECTION_FIELDS.skills)).toHaveProperty('items')
  })
})

describe('schema', () => {
  it('normalizes broken or missing data without throwing', () => {
    const data = normalizePortfolio({ profile: { name: 5 }, projects: [null, { title: 'X', tags: 'oops' }], skills: 'bad' })
    expect(data.profile.name).toBe('5')
    expect(data.projects).toHaveLength(1)
    expect(data.projects[0].tags).toEqual([])
    expect(data.projects[0].id).toMatch(/^proj-/)
    expect(data.skills).toEqual([])
    expect(data.categories.length).toBeGreaterThan(0)
    expect(normalizePortfolio(null).profile.socials).toEqual([])
  })

  it('keeps the shipped JSON intact through normalization', () => {
    const data = normalizePortfolio(published)
    expect(data.projects[0].title).toBe(published.projects[0].title)
    expect(data.education[0].institution).toBe(published.education[0].institution)
    expect(normalizePortfolio(data)).toEqual(data) // idempotent
  })

  it('turns an old single "image" into the first screenshot and caps the list', () => {
    const old = normalizePortfolio({ projects: [{ title: 'A', image: 'uploads/a.webp' }] })
    expect(old.projects[0].images).toEqual(['uploads/a.webp'])
    expect(old.projects[0]).not.toHaveProperty('image')
    const many = normalizePortfolio({ projects: [{ title: 'B', images: Array.from({ length: 12 }, (_, i) => `uploads/${i}.webp`), image: 'ignored' }] })
    expect(many.projects[0].images).toHaveLength(8)
    expect(many.projects[0].images[0]).toBe('uploads/0.webp')
    expect(normalizePortfolio({ projects: [{ title: 'C' }] }).projects[0].images).toEqual([])
  })

  it('detects placeholders', () => {
    expect(isPlaceholder('[Your Name]')).toBe(true)
    expect(isPlaceholder('Ayesha Khan')).toBe(false)
  })
})

describe('assets', () => {
  it('resolves stored paths against the base URL', () => {
    expect(assetUrl('uploads/a.webp')).toBe('/uploads/a.webp')
    expect(assetUrl('https://x.com/a.png')).toBe('https://x.com/a.png')
    expect(assetUrl('data:image/png;base64,AA')).toBe('data:image/png;base64,AA')
    expect(assetUrl('')).toBe('')
  })
})

describe('storage', () => {
  it('turns quota errors into StorageFullError', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      const e = new Error('full')
      e.name = 'QuotaExceededError'
      throw e
    })
    expect(() => writeJSON('k', { a: 1 })).toThrow(StorageFullError)
  })
})

function jsonResponse(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } })
}

describe('github api', () => {
  it('maps rate limits, 404s and network errors to friendly kinds', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch')
    fetchMock.mockResolvedValueOnce(jsonResponse({ message: 'rate' }, 403, { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1900000000' }))
    await expect(githubRequest('/users/a', { useCache: false })).rejects.toMatchObject({ kind: 'rate-limit' })

    fetchMock.mockResolvedValueOnce(jsonResponse({ message: 'Not Found' }, 404))
    await expect(githubRequest('/users/b', { useCache: false })).rejects.toMatchObject({ kind: 'not-found' })

    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    const err = await githubRequest('/users/c', { useCache: false }).catch((e) => e)
    expect(err).toBeInstanceOf(GitHubError)
    expect(describeGitHubError(err)).toMatch(/internet connection/)
  })

  it('caches successful public GET requests', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse({ login: 'me' }))
    await githubRequest('/users/me')
    await githubRequest('/users/me')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('never caches authenticated requests', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => jsonResponse({ ok: true }))
    await githubRequest('/repos/a/b', { token: 't' })
    await githubRequest('/repos/a/b', { token: 't' })
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer t')
  })
})

describe('publish', () => {
  it('parses data URLs', () => {
    expect(parseDataUrl('data:image/webp;base64,QUJD')).toEqual({ mime: 'image/webp', base64: 'QUJD', ext: 'webp' })
    expect(parseDataUrl('data:application/pdf;base64,JVBE').ext).toBe('pdf')
  })

  it('commits images and JSON in a single commit', async () => {
    const calls = []
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, opts = {}) => {
      const path = url.replace('https://api.github.com/repos/me/site', '')
      const body = opts.body ? JSON.parse(opts.body) : null
      calls.push({ method: opts.method, path, body })
      if (path === '') return jsonResponse({ permissions: { push: true } })
      if (path === '/git/ref/heads/main') return jsonResponse({ object: { sha: 'parent' } })
      if (path === '/git/commits/parent') return jsonResponse({ tree: { sha: 'basetree' } })
      if (path === '/git/blobs') return jsonResponse({ sha: `blob${calls.length}` }, 201)
      if (path === '/git/trees') return jsonResponse({ sha: 'newtree' }, 201)
      if (path === '/git/commits') return jsonResponse({ sha: 'newcommit' }, 201)
      if (path === '/git/refs/heads/main') return jsonResponse({ object: { sha: 'newcommit' } })
      return jsonResponse({}, 404)
    })

    const photo = 'data:image/webp;base64,UklGRg=='
    const data = normalizePortfolio({ ...published, profile: { ...published.profile, photo }, projects: [{ ...published.projects[0], images: [photo, photo] }] })
    expect(countPendingFiles(data)).toBe(3) // same image used 3 times

    const steps = []
    const result = await publishPortfolio({ owner: 'me', repo: 'site', token: 'tkn', data, onProgress: (s) => steps.push(s) })

    // Same image used twice is uploaded once, and both fields point to the committed file.
    const blobCalls = calls.filter((c) => c.path === '/git/blobs')
    expect(blobCalls).toHaveLength(2) // 1 image + 1 json
    expect(result.data.profile.photo).toMatch(/^uploads\/[0-9a-f]{12}\.webp$/)
    expect(result.data.projects[0].images).toEqual([result.data.profile.photo, result.data.profile.photo])
    expect(result.data.updatedAt).toBeTruthy()

    const tree = calls.find((c) => c.path === '/git/trees').body
    expect(tree.base_tree).toBe('basetree')
    expect(tree.tree.map((t) => t.path).sort()).toEqual([`public/${result.data.profile.photo}`, 'public/data/portfolio.json'].sort())

    const jsonBlob = JSON.parse(blobCalls[1].body.content)
    expect(jsonBlob.profile.photo).toBe(result.data.profile.photo)
    expect(JSON.stringify(jsonBlob)).not.toContain('data:image')

    const refUpdate = calls.find((c) => c.method === 'PATCH')
    expect(refUpdate.body).toEqual({ sha: 'newcommit', force: false })
    expect(result.commitUrl).toBe('https://github.com/me/site/commit/newcommit')
    expect(steps).toContain('Creating commit')
  })

  it('refuses tokens without write access', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse({ permissions: { push: false } }))
    await expect(publishPortfolio({ owner: 'me', repo: 'site', token: 't', data: normalizePortfolio(published) })).rejects.toMatchObject({ kind: 'auth' })
  })

  it('requires a token and repository', async () => {
    await expect(publishPortfolio({ owner: '', repo: '', token: 't', data: {} })).rejects.toThrow(/repository/)
    await expect(publishPortfolio({ owner: 'a', repo: 'b', token: '', data: {} })).rejects.toThrow(/token/)
  })
})
