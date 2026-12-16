import { ChevronDown, ChevronUp } from 'lucide-react'

/** Move-up / move-down buttons. Keyboard and screen-reader friendly, unlike drag and drop. */
export default function ReorderButtons({ index, total, onMove, label }) {
  const cls = 'rounded-md p-1 text-muted transition-colors hover:bg-surface-2 hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent'
  return (
    <div className="flex flex-col">
      <button type="button" className={cls} disabled={index === 0} onClick={() => onMove(index, index - 1)} aria-label={`Move ${label} up`}>
        <ChevronUp size={16} />
      </button>
      <button type="button" className={cls} disabled={index === total - 1} onClick={() => onMove(index, index + 1)} aria-label={`Move ${label} down`}>
        <ChevronDown size={16} />
      </button>
    </div>
  )
}
