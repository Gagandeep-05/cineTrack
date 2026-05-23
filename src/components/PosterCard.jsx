// src/components/PosterCard.jsx
import { useState } from 'react'

// Deterministic tint colors from title character
const TINTS = [
  'linear-gradient(160deg,#1a2a3a,#0d1a24)',
  'linear-gradient(160deg,#1a1a2a,#0d0d1e)',
  'linear-gradient(160deg,#2a1a1a,#1a0d0d)',
  'linear-gradient(160deg,#1a2a1a,#0d1a0d)',
  'linear-gradient(160deg,#2a2a1a,#1a1a0d)',
  'linear-gradient(160deg,#1a2a2a,#0d1a1a)',
]

function tint(title) {
  return TINTS[(title?.charCodeAt(0) || 0) % TINTS.length]
}

function starsFor(rating) {
  if (!rating) return null
  const full = Math.round(rating / 2)
  return '★'.repeat(Math.max(0, Math.min(full, 5)))
}

const SIZES = {
  xs: { w: 72,  h: 108 },
  sm: { w: 92,  h: 138 },
  md: { w: 120, h: 180 },
  lg: { w: 150, h: 225 },
  xl: { w: 190, h: 285 },
}

export default function PosterCard({
  movie,
  size = 'md',
  showInfo = true,
  onEdit,
  onDelete,
  onMarkWatched,
}) {
  const [imgErr, setImgErr] = useState(false)
  const { w, h } = SIZES[size] || SIZES.md

  const hasImg = movie.poster && !imgErr

  return (
    <div style={{ width: w, flexShrink: 0 }}>
      {/* ── Poster image area ── */}
      <div className="poster" style={{ width: w, height: h }}>
        {hasImg ? (
          <img
            src={movie.poster}
            alt={movie.title}
            onError={() => setImgErr(true)}
            loading="lazy"
          />
        ) : (
          <div className="poster-placeholder-img" style={{ background: tint(movie.title) }}>
            🎬
          </div>
        )}

        {/* Hover overlay with actions */}
        <div className="poster-overlay">
          {(onMarkWatched || onEdit || onDelete) && (
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 2 }}>
              {onMarkWatched && movie.status !== 'watched' && (
                <button
                  onClick={e => { e.stopPropagation(); onMarkWatched(movie) }}
                  style={{ fontSize: 9, fontWeight: 700, padding: '3px 7px', borderRadius: 2, background: 'var(--c-green)', color: '#000', border: 'none', cursor: 'pointer' }}
                >✓ Watched</button>
              )}
              {onEdit && (
                <button
                  onClick={e => { e.stopPropagation(); onEdit(movie) }}
                  style={{ fontSize: 9, padding: '3px 7px', borderRadius: 2, background: 'rgba(255,255,255,0.12)', color: '#fff', border: 'none', cursor: 'pointer' }}
                >Edit</button>
              )}
              {onDelete && (
                <button
                  onClick={e => { e.stopPropagation(); onDelete(movie) }}
                  style={{ fontSize: 9, padding: '3px 7px', borderRadius: 2, background: 'rgba(180,30,30,0.65)', color: '#fff', border: 'none', cursor: 'pointer' }}
                >✕</button>
              )}
            </div>
          )}
          {size !== 'xs' && size !== 'sm' && (
            <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.85)', fontWeight: 600, lineHeight: 1.3 }}>
              {movie.title}
            </p>
          )}
        </div>

        {/* Rating badge */}
        {movie.rating && <div className="poster-rating">★ {Number(movie.rating).toFixed(1)}</div>}

        {/* Status dot */}
        {movie.status === 'watching' && <div className="poster-status-dot" />}
      </div>

      {/* ── Below-poster text ── */}
      {showInfo && (
        <div style={{ marginTop: 5 }}>
          <p style={{
            fontSize: 11, fontWeight: 600, color: 'var(--c-white)',
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            lineHeight: 1.3,
          }}>{movie.title}</p>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
            <span style={{ fontSize: 10, color: 'var(--c-text-dim)' }}>{movie.releaseYear || ''}</span>
            {movie.rating && (
              <span style={{ fontSize: 9, color: 'var(--c-orange)', letterSpacing: 1 }}>
                {starsFor(movie.rating)}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
