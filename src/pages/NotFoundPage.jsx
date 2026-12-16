import { useEffect } from 'react'
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page not found'
  }, [])

  return (
    <main className="bg-grid flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="mt-2 text-3xl font-bold text-ink">This page does not exist.</h1>
      <p className="mt-3 text-muted">The link may be broken or the page may have moved.</p>
      <Link to="/" className="mt-6 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-ink hover:brightness-110">
        Back to the portfolio
      </Link>
    </main>
  )
}
