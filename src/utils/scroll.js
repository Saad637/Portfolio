/** Smoothly scrolls to a section by id (works with any router). */
export function scrollToSection(id, event) {
  event?.preventDefault()
  const el = document.getElementById(id)
  if (!el) return
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  el.focus?.({ preventScroll: true })
}

/** "Ayesha Khan" -> "AK". Falls back to a code bracket for placeholders. */
export function initials(name) {
  if (!name || /^\[.*\]$/.test(name.trim())) return '</>'
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('')
}
