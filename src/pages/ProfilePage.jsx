// src/pages/ProfilePage.jsx — Letterboxd-style profile
import { useAppContext } from '../context/AppContext.jsx'
import { useMovies } from '../hooks/useMovies.js'
import PosterCard from '../components/PosterCard.jsx'
import LbSectionHeader from '../components/LbSectionHeader.jsx'

function StatPill({ value, label }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 20, fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>{value}</div>
      <div className="section-label" style={{ marginTop: 3 }}>{label}</div>
    </div>
  )
}

export default function ProfilePage() {
  const { user } = useAppContext()
  const { movies, stats, loading } = useMovies()

  const watched   = movies.filter(m => m.status === 'watched')
  const watchlist = movies.filter(m => m.status === 'plan_to_watch')
  const topRated  = [...movies].filter(m => m.rating).sort((a,b) => b.rating - a.rating).slice(0, 8)

  // Genre counts
  const genreCounts = {}
  movies.forEach(m => { genreCounts[m.genre] = (genreCounts[m.genre] || 0) + 1 })
  const topGenres = Object.entries(genreCounts).sort((a,b) => b[1]-a[1]).slice(0, 5)

  const by = {}
  ;(stats?.byStatus || []).forEach(s => { by[s._id] = s.count })

  const initial = user?.name?.[0]?.toUpperCase() || '?'
  const name    = user?.name || 'Cinephile'
  const email   = user?.email || ''

  return (
    <div>
      {/* ── Banner + Avatar ── */}
      <div style={{ background: 'var(--c-bg-raise)', borderRadius: 6, border: '1px solid var(--c-border)', overflow: 'hidden', marginBottom: 28 }}>
        {/* Banner */}
        <div style={{ height: 120, background: 'linear-gradient(135deg, #0d2014 0%, #0a1420 50%, #1a0d14 100%)', position: 'relative' }} />

        {/* Avatar + info */}
        <div style={{ padding: '0 24px 20px', position: 'relative' }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'var(--c-green)', color: '#000',
            fontWeight: 900, fontSize: 26,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '3px solid var(--c-bg)',
            position: 'relative', marginTop: -36,
          }}>{initial}</div>

          <div style={{ marginTop: 10 }}>
            <h1 style={{ fontSize: 20, fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>{name}</h1>
            <p style={{ fontSize: 12, color: 'var(--c-text-dim)', marginTop: 2 }}>{email}</p>
          </div>

          {/* Stats row */}
          <div style={{ display: 'flex', gap: 32, marginTop: 20, paddingTop: 20, borderTop: '1px solid var(--c-border)' }}>
            <StatPill value={by['watched'] ?? 0}       label="Films watched"  />
            <StatPill value={by['watching'] ?? 0}      label="Watching"       />
            <StatPill value={by['plan_to_watch'] ?? 0} label="Watchlist"      />
            <StatPill value={stats?.avgRating ? stats.avgRating.toFixed(1) : '—'} label="Avg rating" />
            <StatPill value={topGenres[0]?.[0] || '—'} label="Top genre"      />
          </div>
        </div>
      </div>

      {/* ── Top rated ── */}
      <div style={{ marginBottom: 36 }}>
        <LbSectionHeader label="Favourite films" />
        {loading ? (
          <div style={{ display: 'flex', gap: 10 }}>
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton" style={{ width: 100, height: 150, borderRadius: 4 }} />)}
          </div>
        ) : topRated.length === 0 ? (
          <p style={{ fontSize: 13, color: 'var(--c-text-faint)' }}>Rate some films to see your favourites here.</p>
        ) : (
          <div className="scroll-row">
            {topRated.map(m => <PosterCard key={m._id} movie={m} size="md" />)}
          </div>
        )}
      </div>

      {/* ── Genre breakdown ── */}
      <div style={{ marginBottom: 36, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div>
          <LbSectionHeader label="Genre taste" />
          <div style={{ background: 'var(--c-bg-raise)', border: '1px solid var(--c-border)', borderRadius: 4, padding: 16 }}>
            {topGenres.length === 0
              ? <p style={{ fontSize: 12, color: 'var(--c-text-faint)' }}>No data yet</p>
              : topGenres.map(([genre, count], i) => {
                const pct = Math.round((count / movies.length) * 100)
                return (
                  <div key={genre} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: i < topGenres.length - 1 ? 10 : 0 }}>
                    <span style={{ fontSize: 12, color: 'var(--c-text)', width: 72, flexShrink: 0 }}>{genre}</span>
                    <div style={{ flex: 1, height: 4, background: 'var(--c-border)', borderRadius: 2, overflow: 'hidden' }}>
                      <div style={{ height: '100%', background: 'var(--c-green)', width: `${pct}%`, borderRadius: 2, transition: 'width 0.5s' }} />
                    </div>
                    <span style={{ fontSize: 11, color: 'var(--c-text-dim)', width: 20, textAlign: 'right' }}>{count}</span>
                  </div>
                )
              })
            }
          </div>
        </div>

        {/* Watchlist preview */}
        <div>
          <LbSectionHeader label="Watchlist" />
          <div style={{ background: 'var(--c-bg-raise)', border: '1px solid var(--c-border)', borderRadius: 4, padding: 16 }}>
            {watchlist.length === 0
              ? <p style={{ fontSize: 12, color: 'var(--c-text-faint)' }}>Nothing in your watchlist yet.</p>
              : watchlist.slice(0, 5).map((m, i) => (
                <div key={m._id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0', borderBottom: i < Math.min(watchlist.length, 5) - 1 ? '1px solid var(--c-border)' : 'none' }}>
                  <div style={{ width: 28, height: 40, borderRadius: 2, background: '#1c3040', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, flexShrink: 0 }}>🎬</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 12, fontWeight: 600, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.title}</p>
                    <p style={{ fontSize: 11, color: 'var(--c-text-dim)' }}>{m.genre}{m.releaseYear ? ` · ${m.releaseYear}` : ''}</p>
                  </div>
                </div>
              ))
            }
          </div>
        </div>
      </div>

      {/* ── Recently watched ── */}
      <div>
        <LbSectionHeader label="Recently watched" />
        {loading ? (
          <div style={{ display: 'flex', gap: 10 }}>
            {Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton" style={{ width: 90, height: 135, borderRadius: 4 }} />)}
          </div>
        ) : watched.length === 0 ? (
          <p style={{ fontSize: 13, color: 'var(--c-text-faint)' }}>You haven't marked any films as watched yet.</p>
        ) : (
          <div className="scroll-row">
            {watched.slice(0, 10).map(m => <PosterCard key={m._id} movie={m} size="sm" />)}
          </div>
        )}
      </div>
    </div>
  )
}
