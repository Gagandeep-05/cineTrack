// src/components/MovieSearch.jsx
// Search-as-you-type TMDB movie picker.
// Props:
//   onSelect(tmdbMovie)  — called when user clicks a result
//   onClose()            — called to dismiss
import { useState, useEffect, useRef } from 'react'
import { searchMovies, posterUrl, primaryGenre } from '../services/tmdb.js'

const NO_KEY = !import.meta.env.VITE_TMDB_KEY || import.meta.env.VITE_TMDB_KEY.includes('placeholder')

export default function MovieSearch({ onSelect, onClose }) {
  const [query,   setQuery]   = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const inputRef = useRef()
  const debounce = useRef()

  useEffect(() => { inputRef.current?.focus() }, [])

  useEffect(() => {
    clearTimeout(debounce.current)
    if (!query.trim()) { setResults([]); return }
    debounce.current = setTimeout(async () => {
      setLoading(true); setError('')
      try {
        const data = await searchMovies(query)
        setResults(data.results?.slice(0, 12) || [])
      } catch (e) {
        setError(e.message || 'Search failed')
      } finally {
        setLoading(false)
      }
    }, 350)
    return () => clearTimeout(debounce.current)
  }, [query])

  return (
    <div className="modal-backdrop" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div onClick={e => e.stopPropagation()}
        style={{ background: '#161c22', border: '1px solid var(--c-border-s)', borderRadius: 6, width: '100%', maxWidth: 560, maxHeight: '80vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* ── Header / Search Input ── */}
        <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--c-border)', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 16, color: 'var(--c-text-dim)', flexShrink: 0 }}>🔍</span>
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search any film — e.g. Inception, The Batman…"
            style={{ flex: 1, background: 'none', border: 'none', outline: 'none', fontSize: 15, color: '#fff', fontFamily: 'var(--font)' }}
          />
          {loading && <span className="spinner" style={{ flexShrink: 0 }} />}
          <button onClick={onClose}
            style={{ background: 'none', border: 'none', color: 'var(--c-text-dim)', cursor: 'pointer', fontSize: 18, flexShrink: 0, lineHeight: 1 }}>✕</button>
        </div>

        {/* ── No TMDB key warning ── */}
        {NO_KEY && (
          <div style={{ padding: '12px 16px', background: 'rgba(255,180,0,0.07)', borderBottom: '1px solid rgba(255,180,0,0.15)' }}>
            <p style={{ fontSize: 11, color: '#f5a623', lineHeight: 1.6 }}>
              ⚠ <strong>TMDB API key not set.</strong> Get a free key at{' '}
              <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noreferrer"
                style={{ color: 'var(--c-green)', textDecoration: 'underline' }}>themoviedb.org/settings/api</a>{' '}
              then add <code style={{ background: 'rgba(255,255,255,0.08)', padding: '1px 5px', borderRadius: 2 }}>VITE_TMDB_KEY=your_key</code> to <code>.env</code> and restart.
            </p>
          </div>
        )}

        {/* ── Results ── */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {error && (
            <p style={{ padding: '16px', fontSize: 12, color: '#f77', textAlign: 'center' }}>⚠ {error}</p>
          )}

          {!error && !loading && query && results.length === 0 && (
            <p style={{ padding: '32px 16px', fontSize: 13, color: 'var(--c-text-dim)', textAlign: 'center' }}>
              No films found for "{query}"
            </p>
          )}

          {!query && !error && (
            <p style={{ padding: '32px 16px', fontSize: 13, color: 'var(--c-text-dim)', textAlign: 'center' }}>
              Start typing to search 500,000+ films from TMDB
            </p>
          )}

          {results.map(movie => {
            const year  = movie.release_date?.slice(0, 4)
            const genre = primaryGenre(movie.genre_ids)
            const img   = posterUrl(movie.poster_path, 'w92')
            const score = movie.vote_average ? movie.vote_average.toFixed(1) : null

            return (
              <button key={movie.id} onClick={() => onSelect(movie)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  width: '100%', padding: '10px 16px', background: 'none', border: 'none',
                  cursor: 'pointer', textAlign: 'left', borderBottom: '1px solid var(--c-border)',
                  transition: 'background 0.12s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >
                {/* Mini poster */}
                <div style={{ width: 38, height: 56, borderRadius: 2, overflow: 'hidden', flexShrink: 0, background: 'var(--c-card)' }}>
                  {img
                    ? <img src={img} alt={movie.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🎬</div>
                  }
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 13, fontWeight: 600, color: '#fff', lineHeight: 1.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {movie.title}
                  </p>
                  <p style={{ fontSize: 11, color: 'var(--c-text-dim)', marginTop: 3 }}>
                    {[year, genre].filter(Boolean).join(' · ')}
                  </p>
                </div>

                {/* TMDB score */}
                {score && (
                  <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--c-orange)', flexShrink: 0 }}>
                    ★ {score}
                  </span>
                )}

                {/* Add hint */}
                <span style={{ fontSize: 10, color: 'var(--c-green)', flexShrink: 0, fontWeight: 700, opacity: 0.8 }}>
                  + LOG
                </span>
              </button>
            )
          })}
        </div>

        {/* ── Footer ── */}
        {results.length > 0 && (
          <div style={{ padding: '8px 16px', borderTop: '1px solid var(--c-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 10, color: 'var(--c-text-dim)' }}>
              {results.length} results · Data from TMDB
            </span>
            <span style={{ fontSize: 10, color: 'var(--c-text-dim)' }}>Click a film to log it →</span>
          </div>
        )}
      </div>
    </div>
  )
}
