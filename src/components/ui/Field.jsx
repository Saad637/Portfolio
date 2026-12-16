import { useId } from 'react'

/**
 * Form controls with a label, optional hint and an error message that is
 * linked to the input for screen readers (aria-describedby / aria-invalid).
 */
function FieldShell({ id, label, hint, error, required, children, className = '' }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="label">
          {label}
          {required && <span className="ml-0.5 text-danger" aria-hidden>*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-danger" role="alert">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

function a11y(id, error, hint) {
  return {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${id}-error` : hint ? `${id}-hint` : undefined,
  }
}

export function TextField({ label, hint, error, required, className, value, onChange, ...props }) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <input
        {...a11y(id, error, hint)}
        className={`input ${error ? 'input-error' : ''}`}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        {...props}
      />
    </FieldShell>
  )
}

export function TextArea({ label, hint, error, required, className, value, onChange, rows = 4, ...props }) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <textarea
        {...a11y(id, error, hint)}
        rows={rows}
        className={`input resize-y leading-relaxed ${error ? 'input-error' : ''}`}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        {...props}
      />
    </FieldShell>
  )
}

export function Select({ label, hint, error, required, className, value, onChange, options, ...props }) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <select
        {...a11y(id, error, hint)}
        className={`input ${error ? 'input-error' : ''}`}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        {...props}
      >
        {options.map((opt) => {
          const o = typeof opt === 'string' ? { value: opt, label: opt } : opt
          return (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          )
        })}
      </select>
    </FieldShell>
  )
}

export function Toggle({ label, description, checked, onChange }) {
  const id = useId()
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border border-line bg-surface-2/40 p-3">
      <label htmlFor={id} className="cursor-pointer">
        <span className="block text-sm font-semibold text-ink">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-muted">{description}</span>}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-accent' : 'bg-line'}`}
      >
        <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : ''}`} />
      </button>
    </div>
  )
}
