/**
 * Publishes the dashboard draft to the GitHub repository as ONE commit using
 * the Git Data API:
 *
 *   1. read the branch's latest commit
 *   2. upload every new image / PDF (still stored as data: URLs) as a blob
 *   3. upload the updated portfolio.json as a blob
 *   4. create a tree + commit containing those files
 *   5. move the branch to the new commit
 *
 * The push triggers the GitHub Actions workflow, which rebuilds and redeploys
 * the site. Visitors see the change once that deploy finishes (about 1-2 min).
 *
 * The token is passed in by the caller at publish time. It is never written
 * into the source code or the built site.
 */
import { REPO_DATA_PATH, REPO_UPLOADS_DIR } from '../config/site'
import { githubRequest, GitHubError } from './github'
import { normalizePortfolio } from '../data/schema'

const EXTENSIONS = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/svg+xml': 'svg',
  'application/pdf': 'pdf',
}

export function parseDataUrl(dataUrl) {
  const match = /^data:([^;,]+)(;base64)?,(.*)$/s.exec(dataUrl)
  if (!match) throw new Error('Invalid embedded file')
  const [, mime, isBase64, payload] = match
  const base64 = isBase64 ? payload : btoa(unescape(encodeURIComponent(decodeURIComponent(payload))))
  return { mime, base64, ext: EXTENSIONS[mime] || 'bin' }
}

async function shortHash(text) {
  const bytes = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .slice(0, 6)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

/** Walks any value and calls fn on every string, returning a new value. */
async function mapStrings(value, fn) {
  if (typeof value === 'string') return fn(value)
  if (Array.isArray(value)) return Promise.all(value.map((v) => mapStrings(v, fn)))
  if (value && typeof value === 'object') {
    const entries = await Promise.all(Object.entries(value).map(async ([k, v]) => [k, await mapStrings(v, fn)]))
    return Object.fromEntries(entries)
  }
  return value
}

export function countPendingFiles(data) {
  let count = 0
  JSON.stringify(data, (_k, v) => {
    if (typeof v === 'string' && v.startsWith('data:')) count += 1
    return v
  })
  return count
}

export async function publishPortfolio({ owner, repo, branch = 'main', token, data, onProgress = () => {} }) {
  if (!owner || !repo) throw new Error('Set the repository owner and name first')
  if (!token) throw new Error('A GitHub access token is required to publish')

  const base = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`
  const call = (path, options = {}) => githubRequest(base + path, { token, ...options })

  onProgress('Checking repository access')
  const repoInfo = await call('')
  if (repoInfo.permissions && !repoInfo.permissions.push) {
    throw new GitHubError('This token can read the repository but not write to it', 'auth', 403)
  }

  onProgress('Reading the latest commit')
  const ref = await call(`/git/ref/heads/${encodeURIComponent(branch)}`)
  const parentSha = ref.object.sha
  const parent = await call(`/git/commits/${parentSha}`)

  const treeEntries = []
  const uploaded = new Map()
  let fileIndex = 0
  const total = countPendingFiles(data)

  const uploadFile = async (value) => {
    fileIndex += 1
    onProgress(`Uploading file ${fileIndex} of ${total}`)
    const { base64, ext } = parseDataUrl(value)
    const name = `${await shortHash(base64)}.${ext}`
    const blob = await call('/git/blobs', { method: 'POST', body: { content: base64, encoding: 'base64' } })
    treeEntries.push({ path: `${REPO_UPLOADS_DIR}/${name}`, mode: '100644', type: 'blob', sha: blob.sha })
    return `uploads/${name}`
  }

  // The same image can appear in several fields; the promise is cached so it uploads once.
  const withFiles = await mapStrings(data, (value) => {
    if (!value.startsWith('data:')) return value
    if (!uploaded.has(value)) uploaded.set(value, uploadFile(value))
    return uploaded.get(value)
  })

  const published = { ...normalizePortfolio(withFiles), updatedAt: new Date().toISOString() }

  onProgress('Uploading portfolio data')
  const jsonBlob = await call('/git/blobs', {
    method: 'POST',
    body: { content: `${JSON.stringify(published, null, 2)}\n`, encoding: 'utf-8' },
  })
  treeEntries.push({ path: REPO_DATA_PATH, mode: '100644', type: 'blob', sha: jsonBlob.sha })

  onProgress('Creating commit')
  const tree = await call('/git/trees', { method: 'POST', body: { base_tree: parent.tree.sha, tree: treeEntries } })
  const commit = await call('/git/commits', {
    method: 'POST',
    body: { message: 'Update portfolio content from dashboard', tree: tree.sha, parents: [parentSha] },
  })

  onProgress('Updating branch')
  await call(`/git/refs/heads/${encodeURIComponent(branch)}`, { method: 'PATCH', body: { sha: commit.sha, force: false } })

  return {
    commitSha: commit.sha,
    commitUrl: `https://github.com/${owner}/${repo}/commit/${commit.sha}`,
    actionsUrl: `https://github.com/${owner}/${repo}/actions`,
    data: published,
  }
}
