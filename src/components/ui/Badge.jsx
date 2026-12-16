const TONES = {
  neutral: 'border-line bg-surface-2 text-muted',
  accent: 'border-accent/30 bg-accent-soft text-accent',
  violet: 'border-accent-2/30 bg-accent-2/10 text-accent-2',
  success: 'border-success/30 bg-success/10 text-success',
  warning: 'border-danger/30 bg-danger/10 text-danger',
}

/** Small pill used for tech tags, skills and status labels. */
export default function Badge({ tone = 'neutral', mono = false, className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${mono ? 'font-mono' : ''} ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  )
}
