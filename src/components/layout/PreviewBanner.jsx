import { Link } from 'react-router-dom'
import { Eye } from 'lucide-react'
import { usePortfolio } from '../../hooks/usePortfolio'

/** Shown only to the owner while previewing unpublished draft changes. */
export default function PreviewBanner() {
  const { previewing, setPreviewing } = usePortfolio()
  if (!previewing) return null

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-accent-2/40 bg-accent-2 px-4 py-2.5 text-sm text-white shadow-lg" role="status">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 font-medium">
          <Eye size={16} aria-hidden /> You are previewing your unpublished draft. Visitors still see the published version.
        </p>
        <div className="flex gap-2">
          <Link to="/admin" className="rounded-md bg-white/15 px-3 py-1 font-semibold hover:bg-white/25">
            Back to dashboard
          </Link>
          <button type="button" onClick={() => setPreviewing(false)} className="rounded-md bg-white px-3 py-1 font-semibold text-accent-2 hover:bg-white/90">
            Exit preview
          </button>
        </div>
      </div>
    </div>
  )
}
