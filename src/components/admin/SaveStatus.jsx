import { AlertTriangle, CheckCircle2 } from 'lucide-react'

/** Small inline "Saved" / error message shown next to Save buttons. */
export default function SaveStatus({ status }) {
  if (!status) return <span aria-live="polite" />
  const ok = status.tone === 'success'
  return (
    <span aria-live="polite" role={ok ? 'status' : 'alert'} className={`inline-flex items-center gap-1.5 text-sm font-medium ${ok ? 'text-success' : 'text-danger'}`}>
      {ok ? <CheckCircle2 size={15} aria-hidden /> : <AlertTriangle size={15} aria-hidden />}
      {status.text}
    </span>
  )
}
