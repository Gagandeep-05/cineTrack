// src/pages/NotFoundPage.jsx
// ─────────────────────────────────────────────────────────────────────────────
// 404 page — shown for any URL that doesn't match a route.
// ─────────────────────────────────────────────────────────────────────────────
import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <section className="flex flex-col items-center justify-center min-h-screen text-center px-4">
      <h1 className="text-8xl font-black text-[var(--color-accent)] mb-4">404</h1>
      <p className="text-2xl font-semibold mb-2">Page Not Found</p>
      <p className="text-[var(--color-text-muted)] mb-8">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link
        to="/"
        className="px-6 py-3 bg-[var(--color-accent)] text-white rounded-lg font-medium hover:bg-[var(--color-accent-hover)] transition-colors"
      >
        ← Back to Home
      </Link>
    </section>
  )
}

export default NotFoundPage
