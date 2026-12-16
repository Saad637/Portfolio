import { useCallback, useEffect, useRef, useState } from 'react'
import { usePortfolio } from './usePortfolio'

/**
 * Wraps updateDraft() and keeps a short-lived status message for the UI:
 * { tone: 'success' | 'warning', text }. Returns true when the save worked.
 */
export function useSaveStatus() {
  const { updateDraft } = usePortfolio()
  const [status, setStatus] = useState(null)
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const save = useCallback(
    (change, message = 'Saved to your draft') => {
      const result = updateDraft(change)
      clearTimeout(timer.current)
      if (result.ok) {
        setStatus({ tone: 'success', text: message })
        timer.current = setTimeout(() => setStatus(null), 3500)
        return true
      }
      setStatus({ tone: 'warning', text: result.error })
      return false
    },
    [updateDraft],
  )

  return { status, save, clearStatus: () => setStatus(null) }
}
