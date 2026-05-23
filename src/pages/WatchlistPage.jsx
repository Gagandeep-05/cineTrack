// src/pages/WatchlistPage.jsx
import { useMovies } from '../hooks/useMovies.js'
import PosterCard from '../components/PosterCard.jsx'
import LbSectionHeader from '../components/LbSectionHeader.jsx'
import { useState } from 'react'

export default function WatchlistPage() {
  const { movies, loading, updateMovie, deleteMovie } = useMovies()
  const [toast, setToast] = useState(null)

  const showToast = msg => { setToast(msg); setTimeout(() => setToast(null), 3000) }

  const watchlist = movies.filter(m => m.status === 'plan_to_watch')

  const handleMark = async movie => {
    try { await updateMovie(movie._id, { status: 'watched' }); showToast(`"${movie.title}" marked as watched`) }
    catch { showToast('Update failed') }
  }

  const handleDelete = async movie => {
    try { await deleteMovie(movie._id); showToast(`"${movie.title}" removed`) }
    catch { showToast('Delete failed') }
  }

  return (
    <div>
      {toast && (
        <div style={{ position: 'fixed', bottom: 20, right: 20, zIndex: 300, background: '#0d2b14', border: '1px solid var(--c-green)', borderRadius: 4, padding: '8px 16px', fontSize: 12, color: 'var(--c-green)' }}>
          {toast}
        </div>
      )}

      <div style={{ marginBottom: 28 }}>
        <LbSectionHeader label="Your watchlist" title="Films to watch" />
        <p style={{ fontSize: 13, color: 'var(--c-text-dim)' }}>
          {watchlist.length} {watchlist.length === 1 ? 'film' : 'films'} on your list
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '16px 12px' }}>
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i}>
              <div className="skeleton" style={{ height: 180, borderRadius: 4 }} />
              <div className="skeleton" style={{ height: 10, marginTop: 6, borderRadius: 2, width: '75%' }} />
            </div>
          ))}
        </div>
      ) : watchlist.length === 0 ? (
        <div style={{ padding: '64px 0', textAlign: 'center' }}>
          <p style={{ fontSize: 36, marginBottom: 12 }}>🔖</p>
          <p style={{ fontSize: 16, fontWeight: 700, color: '#fff', marginBottom: 8 }}>Your watchlist is empty</p>
          <p style={{ fontSize: 13, color: 'var(--c-text-dim)' }}>Add films you want to see from your dashboard.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '16px 12px' }}>
          {watchlist.map(m => (
            <PosterCard key={m._id} movie={m} size="md" onMarkWatched={handleMark} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  )
}
