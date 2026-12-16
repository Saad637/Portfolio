import { useId, useRef, useState } from 'react'
import { ImagePlus, Loader2, Trash2 } from 'lucide-react'
import { compressImage } from '../../utils/files'
import { assetUrl } from '../../utils/assets'

/**
 * Picks an image, compresses it in the browser, and returns a data: URL.
 * The image is committed to the repository as a real file when you publish.
 */
export default function ImagePicker({ label, value, onChange, aspect = 'aspect-video', hint, maxWidth }) {
  const id = useId()
  const input = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleFile(file) {
    if (!file) return
    setError('')
    setBusy(true)
    try {
      onChange(await compressImage(file, maxWidth))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ''
    }
  }

  return (
    <div>
      <span className="label" id={`${id}-label`}>
        {label}
      </span>
      <div className={`relative overflow-hidden rounded-xl border border-dashed border-line bg-surface-2/50 ${aspect}`}>
        {value ? (
          <img src={assetUrl(value)} alt="" className="h-full w-full object-cover" />
        ) : (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="flex h-full w-full flex-col items-center justify-center gap-2 text-sm text-muted transition-colors hover:text-accent"
            aria-labelledby={`${id}-label`}
          >
            {busy ? <Loader2 className="animate-spin" size={22} /> : <ImagePlus size={22} />}
            <span>{busy ? 'Optimizing image…' : 'Choose an image'}</span>
          </button>
        )}
        {value && (
          <div className="absolute right-2 bottom-2 flex gap-2">
            <button type="button" onClick={() => input.current?.click()} className="rounded-lg bg-black/70 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-black/85">
              Replace
            </button>
            <button type="button" onClick={() => onChange('')} className="rounded-lg bg-black/70 p-1.5 text-white hover:bg-red-600" aria-label={`Remove ${label}`}>
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>
      <input
        ref={input}
        id={id}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="sr-only"
        aria-labelledby={`${id}-label`}
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      {error ? <p className="mt-1.5 text-xs font-medium text-danger" role="alert">{error}</p> : hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  )
}
