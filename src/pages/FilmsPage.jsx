// src/pages/FilmsPage.jsx
// Browse films by category and genre, powered by TMDB
import { useState, useEffect, useCallback } from 'react'
import { getTrending, getPopular, getTopRated, getNowPlaying, discoverMoviesByGenre, getGenreList, posterUrl } from '../services/tmdb.js'
import MovieDetailModal from '../components/MovieDetailModal.jsx'
import { useMovies } from '../hooks/useMovies.js'

const CATEGORIES = [
  { key: 'trending',    label: '🔥 Trending',      fn: () => getTrending()     },
  { key: 'popular',     label: '⭐ Popular',        fn: () => getPopular()      },
  { key: 'top_rated',   label: '🏆 Top Rated',      fn: () => getTopRated()     },
  { key: 'now_playing', label: '🎬 In Theatres',    fn: () => getNowPlaying()   },
]

function PosterGrid({ movies, onDetail, loading }) {
  if (loading) return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px,1fr))', gap: '20px 12px', marginTop: 24 }}>
      {Array.from({ length: 20 }).map((_, i) => (
        <div key={i}>
          <div className="skel" style={{ height: 195, borderRadius: 4 }} />
          <div className="skel" style={{ height: 9, marginTop: 6, width: '70%' }} />
          <div className="skel" style={{ height: 8, marginTop: 4, width: '40%' }} />
        </div>
      ))}
    </div>
  )
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px,1fr))', gap: '20px 12px', marginTop: 24 }}>
      {movies.map(m => {
        const img  = m.poster_path ? posterUrl(m.poster_path) : null
        const year = (m.release_date || '').slice(0, 4)
        const score = m.vote_average?.toFixed(1)
        return (
          <div key={m.id} style={{ cursor: 'pointer' }} onClick={() => onDetail(m)}>
            <div className="poster" style={{ width: '100%', aspectRatio: '2/3' }}>
              {img
                ? <img src={img} alt={m.title} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                : <div className="poster-placeholder-img" style={{ background: 'var(--c-card)', height: '100%' }}>🎬</div>
              }
              {score && <div className="poster-rating">★ {score}</div>}
              <div className="poster-overlay">
                <p style={{ fontSize: 11, fontWeight: 600, color: '#fff', lineHeight: 1.3 }}>{m.title}</p>
              </div>
            </div>
            <p style={{ marginTop: 6, fontSize: 12, fontWeight: 600, color: 'var(--c-white)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.title}</p>
            <p style={{ fontSize: 11, color: 'var(--c-text-dim)' }}>{year}</p>
          </div>
        )
      })}
    </div>
  )
}

export default function FilmsPage() {
  const [activeCategory, setActiveCategory] = useState('trending')
  const [activeGenreId,  setActiveGenreId]  = useState(null)
  const [genres,         setGenres]         = useState([])
  const [movies,         setMovies]         = useState([])
  const [loading,        setLoading]        = useState(true)
  const [detailMovie,    setDetailMovie]    = useState(null)
  const [toast,          setToast]          = useState(null)
  const { addMovie } = useMovies()

  // Load genres
  useEffect(() => {
    getGenreList().then(d => setGenres(d.genres || [])).catch(() => {})
  }, [])

  // Load movies when category or genre changes
  useEffect(() => {
    setLoading(true)
    setMovies([])
    const cat = CATEGORIES.find(c => c.key === activeCategory)
    const promise = activeGenreId
      ? discoverMoviesByGenre(activeGenreId)
      : cat?.fn()

    promise?.then(d => setMovies(d.results || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [activeCategory, activeGenreId])

  const handleGenre = useCallback(id => {
    setActiveGenreId(g => g === id ? null : id)
    setActiveCategory('trending')
  }, [])

  const handleLog = useCallback(async (movieData) => {
    await addMovie(movieData)
    setToast(`"${movieData.title}" logged ✓`)
    setTimeout(() => setToast(null), 3000)
  }, [addMovie])

  const title = activeGenreId
    ? genres.find(g => g.id === activeGenreId)?.name || 'Genre'
    : CATEGORIES.find(c => c.key === activeCategory)?.label || 'Films'

  return (
    <div>
      {toast && <div className="toast ok">{toast}</div>}

      {/* ── Header ── */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 26, fontWeight: 900, color: '#fff', letterSpacing: '-0.03em' }}>Films</h1>
        <p style={{ fontSize: 13, color: 'var(--c-text)', marginTop: 4 }}>Browse and discover films from TMDB's catalogue of 500,000+ titles</p>
      </div>

      {/* ── Category tabs ── */}
      <div className="lb-tabs" style={{ marginBottom: 20 }}>
        {CATEGORIES.map(c => (
          <button key={c.key}
            onClick={() => { setActiveCategory(c.key); setActiveGenreId(null) }}
            className={`lb-tab${activeCategory === c.key && !activeGenreId ? ' active' : ''}`}>
            {c.label}
          </button>
        ))}
      </div>

      {/* ── Genre pills ── */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 28 }}>
        {genres.map(g => (
          <button key={g.id} onClick={() => handleGenre(g.id)}
            style={{
              padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 600,
              cursor: 'pointer', transition: 'all 0.15s',
              background: activeGenreId === g.id ? 'var(--c-green)' : 'var(--c-card)',
              color:      activeGenreId === g.id ? '#000' : 'var(--c-text)',
              border:     activeGenreId === g.id ? '1px solid var(--c-green)' : '1px solid var(--c-border)',
            }}>
            {g.name}
          </button>
        ))}
      </div>

      {/* ── Results label ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
        <p className="section-label">{title}</p>
        <p style={{ fontSize: 11, color: 'var(--c-text-dim)' }}>{loading ? '…' : `${movies.length} films`}</p>
      </div>

      <PosterGrid movies={movies} onDetail={setDetailMovie} loading={loading} />

      {/* Detail modal */}
      {detailMovie && (
        <MovieDetailModal
          tmdbId={detailMovie.id}
          tmdbBasic={detailMovie}
          onClose={() => setDetailMovie(null)}
          onLog={handleLog}
        />
      )}
    </div>
  )
}
