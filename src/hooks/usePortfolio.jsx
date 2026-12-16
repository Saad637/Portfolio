/* eslint-disable react-refresh/only-export-components */
/**
 * Portfolio data store.
 *
 * published : the content in public/data/portfolio.json (what every visitor sees)
 * draft     : the owner's unpublished edits, saved in THIS browser's localStorage
 *
 * The public site always shows `published`, unless the owner turns on
 * "Preview draft" in the dashboard. That preview exists only in the owner's
 * browser; nothing in localStorage ever reaches other visitors until it is
 * published to GitHub.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { DATA_FILE, STORAGE_KEYS } from '../config/site'
import { normalizePortfolio } from '../data/schema'
import { readJSON, removeKey, writeJSON, StorageFullError } from '../utils/storage'

const PortfolioContext = createContext(null)

export function PortfolioProvider({ children, initialData = null }) {
  const [published, setPublished] = useState(() => (initialData ? normalizePortfolio(initialData) : null))
  const [status, setStatus] = useState(initialData ? 'ready' : 'loading')
  const [loadError, setLoadError] = useState(null)
  const [draft, setDraft] = useState(() => {
    const saved = readJSON(STORAGE_KEYS.draft)
    return saved ? normalizePortfolio(saved) : null
  })
  const [previewing, setPreviewingState] = useState(() => readJSON(STORAGE_KEYS.preview, false, 'session') === true)

  const load = useCallback(async () => {
    setStatus('loading')
    setLoadError(null)
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}${DATA_FILE}`, { cache: 'no-cache' })
      if (!res.ok) throw new Error(`Could not load portfolio data (HTTP ${res.status})`)
      setPublished(normalizePortfolio(await res.json()))
      setStatus('ready')
    } catch (err) {
      setLoadError(err.message || 'Could not load portfolio data')
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    if (!initialData) load()
  }, [initialData, load])

  /**
   * Applies a change to the draft and saves it to localStorage.
   * `change` is either a new object or a function (current) => new object.
   * Returns { ok: true } or { ok: false, error } (for example when storage is full).
   */
  const updateDraft = useCallback(
    (change) => {
      const current = draft ?? published
      if (!current) return { ok: false, error: 'Portfolio data has not loaded yet' }
      const next = normalizePortfolio(typeof change === 'function' ? change(structuredClone(current)) : change)
      try {
        writeJSON(STORAGE_KEYS.draft, next)
      } catch (err) {
        return { ok: false, error: err instanceof StorageFullError ? err.message : 'Could not save to browser storage' }
      }
      setDraft(next)
      return { ok: true }
    },
    [draft, published],
  )

  const discardDraft = useCallback(() => {
    removeKey(STORAGE_KEYS.draft)
    setDraft(null)
  }, [])

  /** Called after a successful publish: the draft becomes the new published data. */
  const markPublished = useCallback((data) => {
    const normalized = normalizePortfolio(data)
    setPublished(normalized)
    removeKey(STORAGE_KEYS.draft)
    setDraft(null)
  }, [])

  const setPreviewing = useCallback((value) => {
    try {
      writeJSON(STORAGE_KEYS.preview, value, 'session')
    } catch {
      /* ignore */
    }
    setPreviewingState(value)
  }, [])

  const value = useMemo(() => {
    const editable = draft ?? published
    const hasChanges = Boolean(draft && published && JSON.stringify(draft) !== JSON.stringify(published))
    return {
      status,
      loadError,
      reload: load,
      published,
      draft: editable,
      hasDraft: Boolean(draft),
      hasChanges,
      updateDraft,
      discardDraft,
      markPublished,
      previewing: previewing && hasChanges,
      setPreviewing,
      // What the public pages render:
      data: previewing && hasChanges ? draft : published,
    }
  }, [status, loadError, load, published, draft, previewing, updateDraft, discardDraft, markPublished, setPreviewing])

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext)
  if (!ctx) throw new Error('usePortfolio must be used inside <PortfolioProvider>')
  return ctx
}
