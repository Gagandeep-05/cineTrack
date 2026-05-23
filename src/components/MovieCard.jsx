// src/components/MovieCard.jsx
// Reusable card used in every grid/list throughout the dashboard
import { useState } from 'react'

const STATUS_META = {
  watched:      { label: 'Watched',      cls: 'badge-watched'  },
  watching:     { label: 'Watching',     cls: 'badge-watching' },
  plan_to_watch:{ label: 'Plan to Watch',cls: 'badge-plan'     },
  dropped:      { label: 'Dropped',      cls: 'badge-dropped'  },
}

function StarRating({ value }) {
  return (
    <div className="flex items-center gap-1">
      <svg width="13" height="13" viewBox="0 0 20 20" fill="var(--yellow)">
        <path d="M10 1l2.39 4.84 5.34.78-3.86 3.76.91 5.32L10 13.27l-4.78 2.51.91-5.32L2.27 6.62l5.34-.78L10 1z"/>
      </svg>
      <span className="text-xs font-semibold" style={{ color: 'var(--yellow)' }}>
        {value ? value.toFixed(1) : '—'}
      </span>
    </div>
  )
}

function MovieCard({ movie, onEdit, onDelete, onMarkWatched }) {
  const [hovered, setHovered] = useState(false)
  const status = STATUS_META[movie.status] || STATUS_META['plan_to_watch']

  // Generate a consistent gradient from the movie title (fallback poster)
  const colors = ['#1a1a3e,#2d2d6e', '#1e2a1e,#2d5a2d', '#2a1e1e,#5a2d2d', '#1e1e2a,#2d2d5a', '#2a1e2a,#5a2d5a']
  const gradIdx = movie.title?.charCodeAt(0) % colors.length || 0

  return (
    <div
      className="glass-card overflow-hidden cursor-pointer group relative"
      style={{ transform: hovered ? 'translateY(-4px)' : 'translateY(0)', transition: 'transform 0.2s, box-shadow 0.2s, border-color 0.2s' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Poster area */}
      <div
        className="relative w-full overflow-hidden"
        style={{ height: '200px', background: `linear-gradient(135deg, ${colors[gradIdx]})` }}
      >
        {movie.poster ? (
          <img src={movie.poster} alt={movie.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 opacity-60">
            <span className="text-4xl">🎬</span>
            <span className="text-xs font-medium px-3 text-center line-clamp-2" style={{ color: 'var(--text-muted)' }}>
              {movie.title}
            </span>
          </div>
        )}

        {/* Hover overlay with actions */}
        <div
          className="absolute inset-0 flex items-center justify-center gap-3 transition-opacity duration-200"
          style={{ background: 'rgba(0,0,0,0.7)', opacity: hovered ? 1 : 0 }}
        >
          <div className="flex flex-col gap-2">
            {onMarkWatched && movie.status !== 'watched' && (
              <button
                onClick={(e) => { e.stopPropagation(); onMarkWatched(movie) }}
                className="btn-ghost text-xs"
                style={{ padding: '5px 12px', fontSize: '0.7rem', borderColor: 'var(--green)', color: 'var(--green)' }}
              >
                ✓ Watched
              </button>
            )}
            {onEdit && (
              <button
                onClick={(e) => { e.stopPropagation(); onEdit(movie) }}
                className="btn-ghost text-xs"
                style={{ padding: '5px 12px', fontSize: '0.7rem' }}
              >
                ✏ Edit
              </button>
            )}
            {onDelete && (
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(movie) }}
                className="btn-ghost text-xs"
                style={{ padding: '5px 12px', fontSize: '0.7rem', borderColor: 'var(--red)', color: 'var(--red)' }}
              >
                ✕ Remove
              </button>
            )}
          </div>
        </div>

        {/* Release year badge */}
        {movie.releaseYear && (
          <div
            className="absolute top-2 right-2 px-2 py-0.5 rounded text-xs font-medium"
            style={{ background: 'rgba(0,0,0,0.7)', color: 'var(--text-secondary)' }}
          >
            {movie.releaseYear}
          </div>
        )}
      </div>

      {/* Info area */}
      <div className="p-3">
        <h3
          className="font-semibold text-sm leading-snug line-clamp-1 mb-1"
          style={{ color: 'var(--text-primary)' }}
        >
          {movie.title}
        </h3>

        <div className="flex items-center justify-between mb-2">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{movie.genre}</span>
          <StarRating value={movie.rating} />
        </div>

        <span className={`badge ${status.cls}`}>{status.label}</span>
      </div>
    </div>
  )
}

export default MovieCard
