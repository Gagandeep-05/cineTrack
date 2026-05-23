// src/components/MovieDetailModal.jsx
// Full TMDB movie detail sheet — shows cast, overview, trailer, ratings.
// Has "Log film", "Add to Watchlist", "Mark Watched" actions.
import { useState, useEffect } from 'react'
import { getMovieDetails, posterUrl, backdropUrl, primaryGenre, tmdbToMovie, normalizeGenre } from '../services/tmdb.js'

const STATUSES = [
  { value:'watched',       label:'Watched',        color:'var(--c-green)'  },
  { value:'watching',      label:'Watching',        color:'#40bcf4'         },
  { value:'plan_to_watch', label:'Add to Watchlist',color:'#f5a623'         },
  { value:'dropped',       label:'Dropped',         color:'#f55'            },
]

export default function MovieDetailModal({ tmdbId, tmdbBasic, onClose, onLog }) {
  const [details, setDetails]   = useState(null)
  const [loading, setLoading]   = useState(true)
  const [error,   setError]     = useState('')
  const [logError, setLogError]  = useState('')
  const [rating,  setRating]    = useState(0)
  const [hover,   setHover]     = useState(0)
  const [status,  setStatus]    = useState('plan_to_watch')
  const [notes,   setNotes]     = useState('')
  const [logging, setLogging]   = useState(false)
  const [logged,  setLogged]    = useState(false)

  useEffect(() => {
    setLoading(true)
    getMovieDetails(tmdbId)
      .then(d => { setDetails(d); setLoading(false) })
      .catch(e => { setError(e.message); setLoading(false) })
  }, [tmdbId])

  const handleLog = async (overrideStatus) => {
    const s = overrideStatus || status
    setLogging(true)
    setLogError('')
    // Normalize genre: TMDB uses "Science Fiction", backend expects "Sci-Fi"
    const rawGenre = details?.genres?.[0]?.name || primaryGenre(tmdbBasic?.genre_ids) || 'Other'
    const movie = {
      ...tmdbToMovie(details || tmdbBasic),
      genre:  normalizeGenre(rawGenre),
      status: s,
      rating: rating || null,
      notes,
    }
    try {
      await onLog(movie)
      setLogged(true)
      setTimeout(onClose, 900)
    } catch (err) {
      setLogError(err?.response?.data?.message || 'Failed to log film. Please try again.')
      setLogging(false)
    }
  }

  const d = details
  const b = tmdbBasic || {}
  const title      = d?.title || b.title
  const overview   = d?.overview || b.overview || ''
  const backImg    = backdropUrl(d?.backdrop_path || b.backdrop_path, 'w1280')
  const postImg    = posterUrl(d?.poster_path    || b.poster_path,    'w342')
  const year       = (d?.release_date || b.release_date || '').slice(0, 4)
  const runtime    = d?.runtime ? `${Math.floor(d.runtime/60)}h ${d.runtime%60}m` : null
  const tmdbScore  = d?.vote_average?.toFixed(1) || b.vote_average?.toFixed(1)
  const genres     = d?.genres?.map(g=>g.name).join(', ') || ''
  const director   = d?.credits?.crew?.find(c => c.job === 'Director')?.name
  const cast       = d?.credits?.cast?.slice(0,5).map(a=>a.name).join(', ')
  const trailer    = d?.videos?.results?.find(v => v.type==='Trailer' && v.site==='YouTube')
  const similar    = d?.similar?.results?.slice(0,5) || []

  return (
    <div className="modal-backdrop"
      style={{ alignItems: 'flex-start', overflowY: 'auto', paddingTop: 40, paddingBottom: 40 }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div onClick={e => e.stopPropagation()}
        style={{ background: '#14181c', border: '1px solid var(--c-border-s)', borderRadius: 6, width: '100%', maxWidth: 820, overflow: 'hidden', position: 'relative' }}>

        {/* ── Backdrop ── */}
        <div style={{ position: 'relative', height: 240, background: '#0d1015', overflow: 'hidden' }}>
          {backImg && (
            <img src={backImg} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.35) saturate(0.6)' }} />
          )}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #14181c 0%, transparent 60%)' }} />
          <button onClick={onClose}
            style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(0,0,0,0.5)', border: '1px solid var(--c-border)', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff', fontSize: 14 }}>✕</button>
        </div>

        {/* ── Content ── */}
        <div style={{ padding: '0 28px 28px', marginTop: -80, position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', gap: 24, alignItems: 'flex-end' }}>
            {/* Poster */}
            <div style={{ width: 120, height: 180, borderRadius: 4, overflow: 'hidden', flexShrink: 0, border: '2px solid var(--c-border-s)', background: 'var(--c-card)' }}>
              {postImg
                ? <img src={postImg} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>🎬</div>
              }
            </div>

            {/* Title block */}
            <div style={{ flex: 1, paddingBottom: 4 }}>
              {loading
                ? <div className="skel" style={{ height: 28, width: 260, borderRadius: 3, marginBottom: 10 }} />
                : <h2 style={{ fontSize: 24, fontWeight: 900, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.2 }}>{title}</h2>
              }
              <div style={{ display: 'flex', gap: 14, marginTop: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                {year    && <span style={{ fontSize: 12, color: 'var(--c-text-dim)' }}>{year}</span>}
                {runtime && <span style={{ fontSize: 12, color: 'var(--c-text-dim)' }}>· {runtime}</span>}
                {tmdbScore && (
                  <span style={{ fontSize: 12, color: 'var(--c-orange)', fontWeight: 700 }}>★ {tmdbScore} TMDB</span>
                )}
                {genres  && <span style={{ fontSize: 11, color: 'var(--c-text-dim)', borderLeft: '1px solid var(--c-border)', paddingLeft: 14 }}>{genres}</span>}
              </div>
              {director && <p style={{ fontSize: 11, color: 'var(--c-text-dim)', marginTop: 6 }}>Directed by <span style={{ color: 'var(--c-text)' }}>{director}</span></p>}
            </div>
          </div>

          {/* Error state */}
          {error && <p style={{ fontSize: 12, color: '#f77', marginTop: 20 }}>⚠ {error} — showing basic info only.</p>}

          {/* Overview */}
          {overview && (
            <p style={{ fontSize: 13, color: 'var(--c-text)', lineHeight: 1.75, marginTop: 20 }}>{overview}</p>
          )}

          {/* Cast */}
          {cast && (
            <p style={{ fontSize: 11, color: 'var(--c-text-dim)', marginTop: 12 }}>
              <span style={{ color: 'var(--c-white)', fontWeight: 600 }}>Cast: </span>{cast}
            </p>
          )}

          {/* Trailer link */}
          {trailer && (
            <a href={`https://youtube.com/watch?v=${trailer.key}`} target="_blank" rel="noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 16, fontSize: 11, color: 'var(--c-green)', fontWeight: 700, textDecoration: 'none', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              ▶ Watch Trailer
            </a>
          )}

          <hr className="divider" style={{ margin: '24px 0' }} />

          {/* ── LOG SECTION ── */}
          <div>
            <p className="section-label" style={{ marginBottom: 16 }}>Add to your diary</p>
            {logError && (
              <div style={{ background:'rgba(220,50,50,0.1)', border:'1px solid rgba(220,50,50,0.3)', borderRadius:3, padding:'8px 12px', fontSize:12, color:'#f77', marginBottom:14 }}>
                ⚠ {logError}
              </div>
            )}

            {logged ? (
              <div style={{ background: 'rgba(0,224,84,0.08)', border: '1px solid rgba(0,224,84,0.25)', borderRadius: 4, padding: '14px', textAlign: 'center' }}>
                <p style={{ fontSize: 14, color: 'var(--c-green)', fontWeight: 700 }}>✓ Logged to your diary!</p>
              </div>
            ) : (
              <>
                {/* Star rating */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                  <span style={{ fontSize: 11, color: 'var(--c-text-dim)', fontWeight: 600 }}>Your rating:</span>
                  <div style={{ display: 'flex', gap: 3 }}>
                    {[1,2,3,4,5].map(s => (
                      <button key={s} type="button"
                        onClick={() => setRating(r => r === s*2 ? 0 : s*2)}
                        onMouseEnter={() => setHover(s*2)}
                        onMouseLeave={() => setHover(0)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 22, color: s*2 <= (hover||rating) ? 'var(--c-orange)' : 'var(--c-border-s)', lineHeight: 1, padding: '0 1px', transition: 'color 0.1s' }}
                      >★</button>
                    ))}
                  </div>
                  {rating > 0 && (
                    <span style={{ fontSize: 11, color: 'var(--c-orange)', fontWeight: 600 }}>{rating}/10</span>
                  )}
                </div>

                {/* Notes */}
                <textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Add a review or note… (optional)"
                  rows={3}
                  className="input"
                  style={{ resize: 'none', marginBottom: 16, fontSize: 12 }}
                />

                {/* Status buttons */}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {STATUSES.map(s => (
                    <button key={s.value} onClick={() => handleLog(s.value)} disabled={logging}
                      style={{
                        flex: 1, minWidth: 120, padding: '9px 12px',
                        background: 'none', border: `1px solid ${s.color}`,
                        color: s.color, borderRadius: 3, cursor: logging ? 'not-allowed' : 'pointer',
                        fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em',
                        opacity: logging ? 0.6 : 1, transition: 'background 0.15s',
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = s.color + '22' }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'none' }}
                    >
                      {logging ? <span className="spinner" /> : s.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* ── Similar films ── */}
          {similar.length > 0 && (
            <div style={{ marginTop: 28 }}>
              <p className="section-label" style={{ marginBottom: 12 }}>You might also like</p>
              <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
                {similar.map(m => (
                  <div key={m.id} style={{ flexShrink: 0, width: 70, cursor: 'pointer' }} onClick={() => { /* open another detail */ }}>
                    <div style={{ width: 70, height: 105, borderRadius: 3, overflow: 'hidden', background: 'var(--c-card)' }}>
                      {m.poster_path
                        ? <img src={posterUrl(m.poster_path,'w92')} alt={m.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>🎬</div>
                      }
                    </div>
                    <p style={{ fontSize: 9, color: 'var(--c-text-dim)', marginTop: 4, lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.title}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
