import { IMAGE_MAX_WIDTH, IMAGE_QUALITY, RESUME_MAX_BYTES } from '../config/site'

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Could not read that file'))
    reader.readAsDataURL(file)
  })
}

/**
 * Resizes an image to at most IMAGE_MAX_WIDTH pixels wide and re-encodes it as
 * WebP (or JPEG if the browser cannot encode WebP). Screenshots straight from a
 * phone can be 5 MB+; this usually brings them under 200 KB, which keeps the
 * draft inside browser storage limits and the live site fast.
 */
export async function compressImage(file, maxWidth = IMAGE_MAX_WIDTH) {
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image file (PNG, JPG or WebP)')
  if (file.type === 'image/svg+xml') return readFileAsDataUrl(file)

  const source = await readFileAsDataUrl(file)
  const img = await new Promise((resolve, reject) => {
    const el = new Image()
    el.onload = () => resolve(el)
    el.onerror = () => reject(new Error('That image could not be opened'))
    el.src = source
  })

  const scale = Math.min(1, maxWidth / img.width)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(img.width * scale)
  canvas.height = Math.round(img.height * scale)
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)

  const webp = canvas.toDataURL('image/webp', IMAGE_QUALITY)
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', IMAGE_QUALITY)
}

export async function readResume(file) {
  if (file.type !== 'application/pdf') throw new Error('The resume must be a PDF file')
  if (file.size > RESUME_MAX_BYTES) throw new Error('Keep the resume PDF under 2 MB')
  return readFileAsDataUrl(file)
}

export function downloadJSON(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
