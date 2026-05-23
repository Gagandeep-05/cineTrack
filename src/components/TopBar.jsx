// src/components/TopBar.jsx
// Top search bar + hamburger toggle for the dashboard layout
import { useState } from 'react'
import { useAppContext } from '../context/AppContext.jsx'

function TopBar({ onMenuToggle }) {
  const [query, setQuery] = useState('')
  const { user } = useAppContext()

  return (
    <header
      className="sticky top-0 z-30 flex items-center gap-4 px-5 h-16"
      style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' }}
    >
      {/* Hamburger (mobile only) */}
      <button
        onClick={onMenuToggle}
        className="lg:hidden p-2 rounded-lg transition-colors"
        style={{ color: 'var(--text-secondary)' }}
        aria-label="Open menu"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
          <rect y="3" width="20" height="2" rx="1"/>
          <rect y="9" width="20" height="2" rx="1"/>
          <rect y="15" width="20" height="2" rx="1"/>
        </svg>
      </button>

      {/* Search */}
      <div className="flex-1 relative max-w-md">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          width="16" height="16" viewBox="0 0 20 20" fill="none"
          style={{ color: 'var(--text-muted)' }}
        >
          <circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="2"/>
          <path d="m15 15 3.5 3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        </svg>
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search movies…"
          className="input-field pl-9"
          style={{ paddingLeft: '2.25rem' }}
        />
      </div>

      <div className="flex-1" />

      {/* User avatar */}
      <div className="flex items-center gap-3">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-medium leading-tight" style={{ color: 'var(--text-primary)' }}>
            {user?.name || 'Guest'}
          </p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Movie Tracker</p>
        </div>
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
          style={{ background: 'var(--accent)', color: '#fff' }}
        >
          {(user?.name?.[0] || 'G').toUpperCase()}
        </div>
      </div>
    </header>
  )
}

export default TopBar
