/**
 * Safe wrappers around localStorage / sessionStorage. Browsers can throw when
 * storage is full, disabled (private mode in some browsers) or blocked, so
 * these never crash the page.
 */

export class StorageFullError extends Error {
  constructor() {
    super('Browser storage is full. Remove some images or export a backup, then try again.')
    this.name = 'StorageFullError'
  }
}

function store(kind) {
  try {
    return kind === 'session' ? window.sessionStorage : window.localStorage
  } catch {
    return null
  }
}

export function readJSON(key, fallback = null, kind = 'local') {
  try {
    const raw = store(kind)?.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function writeJSON(key, value, kind = 'local') {
  const s = store(kind)
  if (!s) return false
  try {
    s.setItem(key, JSON.stringify(value))
    return true
  } catch (err) {
    if (err && (err.name === 'QuotaExceededError' || err.code === 22 || err.code === 1014)) {
      throw new StorageFullError()
    }
    return false
  }
}

export function removeKey(key, kind = 'local') {
  try {
    store(kind)?.removeItem(key)
  } catch {
    /* ignore */
  }
}
