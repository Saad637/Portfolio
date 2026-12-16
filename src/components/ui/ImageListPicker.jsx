import { useId, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, ImagePlus, Loader2, Star, Trash2 } from 'lucide-react'
import { compressImage } from '../../utils/files'
import { assetUrl } from '../../utils/assets'
import { moveItem } from '../../utils/list'

/**
 * Several screenshots for one project. You can pick many files at once; each is
 * resized and compressed in the browser. The first image is the cover shown on
 * the project card; the others appear in the project's gallery.
 */
export default function ImageListPicker({ label, value = [], onChange, max = 8, hint }) {
  const id = useId()
  const input = useRef(null)
  const [busy, setBusy] = useState(0)
  const [error, setError] = useState('')
  const left = max - value.length

  async function addFiles(fileList) {
    const files = [...(fileList || [])]
    if (!files.length) return
    setError('')
    const accepted = files.slice(0, Math.max(0, left))
    if (files.length > accepted.length) setError(`You can add up to ${max} screenshots. ${files.length - accepted.length} file(s) were skipped.`)
    setBusy(accepted.length)
    const added = []
    for (const file of accepted) {
      try {
        added.push(await compressImage(file))
      } catch (err) {
        setError(`${file.name}: ${err.message}`)
      }
      setBusy((n) => n - 1)
    }
    if (added.length) onChange([...value, ...added])
    if (input.current) input.current.value = ''
  }

  const btn = 'rounded-md bg-black/70 p-1.5 text-white transition-colors hover:bg-black/90 disabled:opacity-30'

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <span className="label mb-0" id={`${id}-label`}>
          {label}
        </span>
        <span className="text-xs text-muted">
          {value.length}/{max}
        </span>
      </div>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3" aria-labelledby={`${id}-label`}>
        {value.map((src, i) => (
          <li key={`${i}-${src.slice(-24)}`} className="group relative aspect-video overflow-hidden rounded-lg border border-line bg-surface-2">
            <img src={assetUrl(src)} alt={`Screenshot ${i + 1}`} className="h-full w-full object-cover" />
            {i === 0 && (
              <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 rounded-md bg-accent px-1.5 py-0.5 text-[11px] font-semibold text-accent-ink">
                <Star size={11} fill="currentColor" aria-hidden /> Cover
              </span>
            )}
            <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-between gap-1">
              <div className="flex gap-1">
                <button type="button" className={btn} disabled={i === 0} onClick={() => onChange(moveItem(value, i, i - 1))} aria-label={`Move screenshot ${i + 1} earlier`}>
                  <ChevronLeft size={13} />
                </button>
                <button type="button" className={btn} disabled={i === value.length - 1} onClick={() => onChange(moveItem(value, i, i + 1))} aria-label={`Move screenshot ${i + 1} later`}>
                  <ChevronRight size={13} />
                </button>
                {i > 0 && (
                  <button type="button" className={`${btn} px-2 text-[11px] font-semibold`} onClick={() => onChange(moveItem(value, i, 0))} aria-label={`Make screenshot ${i + 1} the cover`}>
                    Cover
                  </button>
                )}
              </div>
              <button type="button" className={`${btn} hover:bg-red-600`} onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label={`Remove screenshot ${i + 1}`}>
                <Trash2 size={13} />
              </button>
            </div>
          </li>
        ))}

        {left > 0 && (
          <li>
            <button
              type="button"
              onClick={() => input.current?.click()}
              disabled={busy > 0}
              className="flex aspect-video w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-line bg-surface-2/50 text-sm text-muted transition-colors hover:border-accent/60 hover:text-accent disabled:cursor-wait"
            >
              {busy > 0 ? <Loader2 size={20} className="animate-spin" /> : <ImagePlus size={20} />}
              <span>{busy > 0 ? `Optimizing ${busy}…` : value.length ? 'Add more' : 'Add screenshots'}</span>
            </button>
          </li>
        )}
      </ul>

      <input
        ref={input}
        id={id}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="sr-only"
        aria-label={`${label}: choose files`}
        onChange={(e) => addFiles(e.target.files)}
      />
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-danger" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>
      )}
    </div>
  )
}
