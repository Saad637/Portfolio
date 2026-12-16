const VARIANTS = {
  primary: 'bg-accent text-accent-ink hover:brightness-110 shadow-sm shadow-accent/20',
  secondary: 'border border-line bg-surface text-ink hover:border-accent/60 hover:text-accent',
  ghost: 'text-muted hover:text-ink hover:bg-surface-2',
  danger: 'bg-danger text-white hover:brightness-110',
  'danger-ghost': 'text-danger hover:bg-danger/10',
}

const SIZES = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2',
  icon: 'h-9 w-9 justify-center',
}

/**
 * One button component for the whole site. Pass `href` to render a link.
 * External links automatically open in a new tab with safe rel attributes.
 */
export default function Button({ variant = 'primary', size = 'md', href, className = '', children, external, ...props }) {
  const classes = `inline-flex select-none items-center justify-center rounded-lg font-semibold transition-all duration-150
    active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`

  if (href) {
    const isExternal = external ?? /^https?:/i.test(href)
    return (
      <a href={href} className={classes} {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...props}>
        {children}
      </a>
    )
  }

  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  )
}
