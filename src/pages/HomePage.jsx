// src/pages/HomePage.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Landing page — shown at route "/"
// Replace this placeholder with real content when building features.
// ─────────────────────────────────────────────────────────────────────────────
function HomePage() {
  return (
    <section className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] text-center px-4">
      <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight mb-4">
        Welcome to{' '}
        <span className="text-[var(--color-accent)]">CineTrack</span>
      </h1>
      <p className="text-lg text-[var(--color-text-muted)] max-w-xl mb-8">
        Your personal movie tracker. Discover, rate, and organise your watchlist —
        all in one place.
      </p>
      <p className="text-sm text-[var(--color-border)] italic">
        🚧 Features coming soon — project setup complete!
      </p>
    </section>
  )
}

export default HomePage
