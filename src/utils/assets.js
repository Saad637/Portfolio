/**
 * Turns a stored asset value into something an <img> or <a> can use.
 *  - "https://..."         -> unchanged (external link)
 *  - "data:image/webp..."  -> unchanged (unpublished image in the local draft)
 *  - "uploads/abc.webp"    -> "/repo-name/uploads/abc.webp" (file committed to /public)
 */
export function assetUrl(value) {
  if (!value) return ''
  if (/^(https?:|data:|blob:)/i.test(value)) return value
  return `${import.meta.env.BASE_URL}${value.replace(/^\/+/, '')}`
}

export function isDataUrl(value) {
  return typeof value === 'string' && value.startsWith('data:')
}
