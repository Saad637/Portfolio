import { AlertTriangle, CheckCircle2, Info } from 'lucide-react'

const TONES = {
  info: { icon: Info, cls: 'border-accent/30 bg-accent-soft text-ink' },
  success: { icon: CheckCircle2, cls: 'border-success/30 bg-success/10 text-ink' },
  warning: { icon: AlertTriangle, cls: 'border-danger/30 bg-danger/10 text-ink' },
}

/** Inline message box for status, warnings and errors. */
export default function Notice({ tone = 'info', title, children, className = '' }) {
  const { icon: Icon, cls } = TONES[tone]
  const color = tone === 'success' ? 'text-success' : tone === 'warning' ? 'text-danger' : 'text-accent'
  return (
    <div role={tone === 'warning' ? 'alert' : 'status'} className={`flex gap-3 rounded-xl border p-4 text-sm ${cls} ${className}`}>
      <Icon size={18} className={`mt-0.5 shrink-0 ${color}`} aria-hidden />
      <div className="min-w-0 leading-relaxed">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className="text-muted">{children}</div>}
      </div>
    </div>
  )
}
