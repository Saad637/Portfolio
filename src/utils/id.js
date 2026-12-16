/** Short unique id for list items, e.g. "proj-k3x9a1". */
export function createId(prefix = 'id') {
  const random = Math.random().toString(36).slice(2, 8)
  return `${prefix}-${Date.now().toString(36).slice(-4)}${random}`
}
