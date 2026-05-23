// src/pages/DashboardPage.jsx
// Letterboxd/Netflix-style dashboard powered by TMDB + your logged films
import { useState, useEffect, useCallback } from 'react'
import { useMovies } from '../hooks/useMovies.js'
import { useAppContext } from '../context/AppContext.jsx'
import { getTrending, getPopular, getTopRated, getNowPlaying, primaryGenre, posterUrl, tmdbToMovie } from '../services/tmdb.js'
import PosterCard from '../components/PosterCard.jsx'
import MovieSearch from '../components/MovieSearch.jsx'
import MovieDetailModal from '../components/MovieDetailModal.jsx'

const GENRES = ['Action','Adventure','Animation','Comedy','Crime','Documentary','Drama','Fantasy','Horror','Mystery','Romance','Sci-Fi','Thriller','Western','Other']
const STATUS_OPTIONS = [
  { value:'plan_to_watch', label:'Plan to Watch' },
  { value:'watching',      label:'Watching'       },
  { value:'watched',       label:'Watched'        },
  { value:'dropped',       label:'Dropped'        },
]

// ── TMDB Poster row ────────────────────────────────────────────────────────
function TmdbPoster({ movie, onDetail }) {
  const [err, setErr] = useState(false)
  const img   = !err && movie.poster_path ? posterUrl(movie.poster_path) : null
  const year  = (movie.release_date || '').slice(0,4)
  const score = movie.vote_average?.toFixed(1)
  const W = 120, H = 180

  return (
    <div style={{ width: W, flexShrink: 0 }}>
      <div className="poster" style={{ width: W, height: H }} onClick={() => onDetail(movie)}>
        {img
          ? <img src={img} alt={movie.title} loading="lazy" onError={() => setErr(true)} />
          : <div className="poster-placeholder-img" style={{ background: 'var(--c-card)' }}>🎬</div>
        }
        {score && <div className="poster-rating">★ {score}</div>}
        <div className="poster-overlay">
          <p style={{ fontSize: 10, fontWeight: 600, color: 'rgba(255,255,255,0.9)', lineHeight: 1.3 }}>{movie.title}</p>
        </div>
      </div>
      <p style={{ marginTop: 5, fontSize: 11, fontWeight: 600, color: 'var(--c-white)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{movie.title}</p>
      <p style={{ fontSize: 10, color: 'var(--c-text-dim)' }}>{year}</p>
    </div>
  )
}

// ── Section shelf ──────────────────────────────────────────────────────────
function TmdbShelf({ label, movies, loading, onDetail }) {
  if (loading) return (
    <div className="shelf-section">
      <div className="skel" style={{ height: 11, width: 160, marginBottom: 14 }} />
      <div style={{ display: 'flex', gap: 10 }}>
        {[1,2,3,4,5,6,7].map(i => <div key={i} className="skel" style={{ width: 120, height: 180, flexShrink: 0 }} />)}
      </div>
    </div>
  )
  if (!movies.length) return null
  return (
    <div className="shelf-section">
      <p className="section-label" style={{ marginBottom: 14 }}>{label}</p>
      <div className="poster-shelf">
        {movies.map(m => <TmdbPoster key={m.id} movie={m} onDetail={onDetail} />)}
      </div>
    </div>
  )
}

// ── Logged film shelf ──────────────────────────────────────────────────────
function MyShelf({ label, movies, loading, onEdit, onDelete, onMarkWatched, onDetail }) {
  if (loading) return (
    <div className="shelf-section">
      <div className="skel" style={{ height: 11, width: 160, marginBottom: 14 }} />
      <div style={{ display: 'flex', gap: 10 }}>
        {[1,2,3,4].map(i => <div key={i} className="skel" style={{ width: 120, height: 180, flexShrink: 0 }} />)}
      </div>
    </div>
  )
  if (!movies.length) return null
  return (
    <div className="shelf-section">
      <p className="section-label" style={{ marginBottom: 14 }}>{label}</p>
      <div className="poster-shelf">
        {movies.map(m => (
          <div key={m._id} onClick={() => m.tmdbId && onDetail({ id: m.tmdbId, title: m.title, poster_path: m.poster?.split('/w342')[1] || null })}>
            <PosterCard movie={m} size="md" onEdit={onEdit} onDelete={onDelete} onMarkWatched={onMarkWatched} />
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Stats strip ────────────────────────────────────────────────────────────
function StatsStrip({ stats, loading }) {
  if (loading) return <div className="skel" style={{ height: 52, borderRadius: 3, marginBottom: 32 }} />
  const by = {}
  ;(stats?.byStatus || []).forEach(s => { by[s._id] = s.count })
  return (
    <div style={{ display: 'flex', borderBottom: '1px solid var(--c-border)', marginBottom: 36 }}>
      {[
        { n: stats?.total ?? 0,                     l: 'Films logged'    },
        { n: by['watched'] ?? 0,                    l: 'Watched'         },
        { n: by['watching'] ?? 0,                   l: 'Watching now'    },
        { n: by['plan_to_watch'] ?? 0,              l: 'In watchlist'    },
        { n: stats?.avgRating?.toFixed(1) ?? '—',  l: 'Avg rating'      },
      ].map((item, i) => (
        <div key={item.l} style={{ padding: '14px 24px', borderRight: i < 4 ? '1px solid var(--c-border)' : 'none' }}>
          <div style={{ fontSize: 22, fontWeight: 900, color: '#fff', letterSpacing: '-0.03em' }}>{item.n}</div>
          <div className="section-label" style={{ marginTop: 4 }}>{item.l}</div>
        </div>
      ))}
    </div>
  )
}

// ── Manual log modal (for when TMDB not used) ──────────────────────────────
function LogModal({ movie, onClose, onSave, saving }) {
  const [form, setForm] = useState(
    movie ? { title:movie.title, genre:movie.genre||'Drama', status:movie.status||'plan_to_watch', rating:movie.rating??'', releaseYear:movie.releaseYear??'', notes:movie.notes??'' }
          : { title:'', genre:'Drama', status:'plan_to_watch', rating:'', releaseYear:'', notes:'' }
  )
  const [err, setErr] = useState('')
  const h = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  const submit = e => {
    e.preventDefault()
    if (!form.title.trim()) { setErr('Title is required'); return }
    onSave({ ...form, rating: form.rating ? +form.rating : null, releaseYear: form.releaseYear ? +form.releaseYear : null })
  }
  const LBL = ({ c }) => <label style={{ display:'block', fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:'var(--c-text-dim)', marginBottom:5 }}>{c}</label>

  return (
    <div className="modal-backdrop" onClick={e => { if (e.target===e.currentTarget) onClose() }}>
      <div className="modal fade-up" onClick={e => e.stopPropagation()}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
          <h2 style={{ fontSize:16, fontWeight:800, color:'#fff' }}>{movie ? 'Edit film' : 'Log a film manually'}</h2>
          <button onClick={onClose} style={{ background:'none', border:'none', color:'var(--c-text-dim)', cursor:'pointer', fontSize:18 }}>✕</button>
        </div>
        {err && <p style={{ fontSize:12, color:'#f55', marginBottom:12 }}>{err}</p>}
        <form onSubmit={submit}>
          <div style={{ marginBottom:14 }}><LBL c="Title *" /><input name="title" value={form.title} onChange={h} className="input" autoFocus placeholder="Film title…" /></div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:14 }}>
            <div><LBL c="Genre" /><select name="genre" value={form.genre} onChange={h} className="input" style={{ cursor:'pointer' }}>{GENRES.map(g=><option key={g}>{g}</option>)}</select></div>
            <div><LBL c="Status" /><select name="status" value={form.status} onChange={h} className="input" style={{ cursor:'pointer' }}>{STATUS_OPTIONS.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}</select></div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:14 }}>
            <div><LBL c="Rating (1–10)" /><input name="rating" type="number" min="1" max="10" step="0.5" value={form.rating} onChange={h} className="input" placeholder="8.5" /></div>
            <div><LBL c="Year" /><input name="releaseYear" type="number" value={form.releaseYear} onChange={h} className="input" placeholder="2024" /></div>
          </div>
          <div style={{ marginBottom:20 }}><LBL c="Notes / Review" /><textarea name="notes" value={form.notes} onChange={h} rows={3} className="input" style={{ resize:'none' }} placeholder="Your thoughts…" /></div>
          <div style={{ display:'flex', gap:10 }}>
            <button type="button" onClick={onClose} className="btn-outline" style={{ flex:1, justifyContent:'center' }}>Cancel</button>
            <button type="submit" className="btn-green" disabled={saving} style={{ flex:1, justifyContent:'center', opacity:saving?0.7:1 }}>
              {saving ? <span className="spinner" /> : (movie ? 'Update' : 'Log film')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Delete confirm ─────────────────────────────────────────────────────────
function DelModal({ title, onConfirm, onCancel, deleting }) {
  return (
    <div className="modal-backdrop">
      <div className="modal fade-up" style={{ maxWidth:340, textAlign:'center' }}>
        <p style={{ fontSize:14, fontWeight:700, color:'#fff', marginBottom:8 }}>Remove "{title}"?</p>
        <p style={{ fontSize:12, color:'var(--c-text)', marginBottom:24 }}>This film will be removed from your diary.</p>
        <div style={{ display:'flex', gap:10 }}>
          <button onClick={onCancel} className="btn-outline" style={{ flex:1, justifyContent:'center' }}>Cancel</button>
          <button onClick={onConfirm} disabled={deleting} className="btn-green" style={{ flex:1, justifyContent:'center', background:'#c0392b', opacity:deleting?0.7:1 }}>
            {deleting ? <span className="spinner" /> : 'Remove'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// MAIN DASHBOARD
// ══════════════════════════════════════════════════════════════════════════════
export default function DashboardPage() {
  const { user }  = useAppContext()
  const { movies, stats, loading, statsLoading, error, filters, setFilter, resetFilters, addMovie, updateMovie, deleteMovie, refetch } = useMovies()

  // TMDB data
  const [trending,   setTrending]   = useState([])
  const [popular,    setPopular]    = useState([])
  const [topRated,   setTopRated]   = useState([])
  const [nowPlaying, setNowPlaying] = useState([])
  const [tmdbLoad,   setTmdbLoad]   = useState(true)

  // UI state
  const [activeTab,    setActiveTab]    = useState('home')
  const [searchOpen,   setSearchOpen]   = useState(false)
  const [detailMovie,  setDetailMovie]  = useState(null)  // TMDB movie object
  const [editMovie,    setEditMovie]    = useState(null)
  const [logModal,     setLogModal]     = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [saving,       setSaving]       = useState(false)
  const [deleting,     setDeleting]     = useState(false)
  const [toast,        setToast]        = useState(null)

  const showToast = useCallback((msg, type='ok') => {
    setToast({ msg, type }); setTimeout(() => setToast(null), 3000)
  }, [])

  // Load TMDB data on mount
  useEffect(() => {
    Promise.allSettled([getTrending(), getPopular(), getTopRated(), getNowPlaying()])
      .then(([t, p, r, n]) => {
        if (t.status==='fulfilled') setTrending(t.value.results?.slice(0,20)||[])
        if (p.status==='fulfilled') setPopular(p.value.results?.slice(0,20)||[])
        if (r.status==='fulfilled') setTopRated(r.value.results?.slice(0,20)||[])
        if (n.status==='fulfilled') setNowPlaying(n.value.results?.slice(0,12)||[])
      })
      .finally(() => setTmdbLoad(false))
  }, [])

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleTmdbSelect = async (tmdbBasic) => {
    // Open detail modal immediately
    setDetailMovie(tmdbBasic)
    setSearchOpen(false)
  }

  const handleLogFromDetail = async (movieData) => {
    await addMovie(movieData)
    showToast(`"${movieData.title}" logged ✓`)
  }

  const handleSave = async data => {
    setSaving(true)
    try {
      if (editMovie) { await updateMovie(editMovie._id, data); showToast('Film updated') }
      else           { await addMovie(data); showToast('Film logged ✓') }
      setLogModal(false); setEditMovie(null)
    } catch (e) { showToast(e.response?.data?.message || 'Error', 'err') }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try { await deleteMovie(deleteTarget._id); showToast(`"${deleteTarget.title}" removed`); setDeleteTarget(null) }
    catch { showToast('Delete failed','err') }
    finally { setDeleting(false) }
  }

  const handleMark = async m => {
    try {
      const next = m.status==='watched' ? 'plan_to_watch' : 'watched'
      await updateMovie(m._id, { status:next })
      showToast(next==='watched' ? 'Marked watched ✓' : 'Moved to watchlist')
    } catch { showToast('Failed','err') }
  }

  // Derived
  const watched   = movies.filter(m => m.status==='watched')
  const watching  = movies.filter(m => m.status==='watching')
  const watchlist = movies.filter(m => m.status==='plan_to_watch')
  const recent    = [...movies].sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0)).slice(0,12)
  const myTopRated = [...movies].filter(m=>m.rating).sort((a,b)=>b.rating-a.rating).slice(0,10)

  const searchQ = (filters.search||'').toLowerCase()
  const TAB_MOVIES = { all:movies, watched, watching, plan_to_watch:watchlist }
  const tabMovies = (TAB_MOVIES[activeTab]||movies).filter(m => !searchQ || m.title.toLowerCase().includes(searchQ))

  const hour = new Date().getHours()
  const greeting = hour<12 ? 'Good morning' : hour<18 ? 'Good afternoon' : 'Good evening'

  return (
    <div>
      {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}

      {/* ── Page Header ── */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:24 }}>
        <div>
          <p style={{ fontSize:10, color:'var(--c-text-dim)', textTransform:'uppercase', letterSpacing:'0.09em', marginBottom:4 }}>{greeting}</p>
          <h1 style={{ fontSize:26, fontWeight:900, color:'#fff', letterSpacing:'-0.03em' }}>{user?.name || 'Your films'}</h1>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <button onClick={() => setSearchOpen(true)} className="btn-outline" style={{ gap:8 }}>
            🔍 Search films
          </button>
          <button onClick={() => { setEditMovie(null); setLogModal(true) }} className="btn-green">
            + Log manually
          </button>
        </div>
      </div>

      {/* ── Stats strip ── */}
      <StatsStrip stats={stats} loading={statsLoading} />

      {/* ── Error banner ── */}
      {error && !loading && (
        <div style={{ background:'#1e1010', border:'1px solid #5c2020', borderRadius:4, padding:'10px 16px', marginBottom:24, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <span style={{ fontSize:12, color:'#f88' }}>⚠ Could not load your films — {error}</span>
          <button onClick={refetch} className="btn-outline" style={{ fontSize:10 }}>Retry</button>
        </div>
      )}

      {/* ── Tabs ── */}
      <div className="lb-tabs" style={{ marginBottom:32 }}>
        {[['home','Discover'],['all','My Films'],['watched','Watched'],['watching','Watching'],['plan_to_watch','Watchlist']].map(([v,l])=>(
          <button key={v} onClick={()=>setActiveTab(v)} className={`lb-tab${activeTab===v?' active':''}`}>
            {l}{v!=='home' && TAB_MOVIES[v] ? ` (${TAB_MOVIES[v].length})` : ''}
          </button>
        ))}
      </div>

      {/* ══ HOME TAB — TMDB discovery ══════════════════════════════════════ */}
      {activeTab==='home' && (
        <div>
          {/* Search prompt */}
          <div style={{ marginBottom:32, padding:'20px 24px', background:'var(--c-bg-raise)', border:'1px solid var(--c-border)', borderRadius:4, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <div>
              <h2 style={{ fontSize:16, fontWeight:800, color:'#fff', marginBottom:4 }}>Discover & track any film</h2>
              <p style={{ fontSize:12, color:'var(--c-text)' }}>Search from 500,000+ films. Click any poster to view details and add to your diary.</p>
            </div>
            <button onClick={() => setSearchOpen(true)} className="btn-green" style={{ fontSize:13, padding:'10px 20px', flexShrink:0 }}>
              🔍 Search a film
            </button>
          </div>

          <TmdbShelf label="🔥 Trending this week" movies={trending}   loading={tmdbLoad} onDetail={setDetailMovie} />
          <TmdbShelf label="🎬 In theatres now"    movies={nowPlaying} loading={tmdbLoad} onDetail={setDetailMovie} />
          <TmdbShelf label="⭐ Popular worldwide"  movies={popular}    loading={tmdbLoad} onDetail={setDetailMovie} />
          <TmdbShelf label="🏆 All-time top rated" movies={topRated}   loading={tmdbLoad} onDetail={setDetailMovie} />

          {/* My diary preview */}
          {movies.length > 0 && (
            <>
              <hr className="divider" style={{ margin:'40px 0 32px' }} />
              <p className="section-label" style={{ marginBottom:4 }}>Your diary</p>
              <p style={{ fontSize:12, color:'var(--c-text)', marginBottom:16 }}>
                Films you've been tracking — <button onClick={()=>setActiveTab('all')} style={{ background:'none',border:'none',color:'var(--c-green)',cursor:'pointer',fontSize:12,fontWeight:700 }}>view all →</button>
              </p>
              <MyShelf label="Recently logged" movies={recent.slice(0,8)} loading={loading} onEdit={m=>{setEditMovie(m);setLogModal(true)}} onDelete={setDeleteTarget} onMarkWatched={handleMark} onDetail={setDetailMovie} />
              {watching.length>0 && <MyShelf label="Currently watching" movies={watching} loading={loading} onEdit={m=>{setEditMovie(m);setLogModal(true)}} onDelete={setDeleteTarget} onMarkWatched={handleMark} onDetail={setDetailMovie} />}
              {watchlist.length>0 && <MyShelf label="Your watchlist"    movies={watchlist.slice(0,8)} loading={loading} onEdit={m=>{setEditMovie(m);setLogModal(true)}} onDelete={setDeleteTarget} onMarkWatched={handleMark} onDetail={setDetailMovie} />}
            </>
          )}
        </div>
      )}

      {/* ══ OTHER TABS — My Films / Watched / Watching / Watchlist ════════ */}
      {activeTab!=='home' && (
        <div>
          {/* Search + filters */}
          <div style={{ display:'flex', gap:10, marginBottom:24, alignItems:'center' }}>
            <div style={{ position:'relative', flex:1, maxWidth:280 }}>
              <span style={{ position:'absolute', left:9, top:'50%', transform:'translateY(-50%)', fontSize:12, color:'var(--c-text-dim)' }}>🔍</span>
              <input value={filters.search||''} onChange={e=>setFilter('search',e.target.value)} placeholder="Filter your films…" className="input" style={{ paddingLeft:30 }} />
            </div>
            <select value={filters.genre||''} onChange={e=>setFilter('genre',e.target.value)} className="input" style={{ cursor:'pointer', width:130 }}>
              <option value="">All genres</option>
              {GENRES.map(g=><option key={g} value={g}>{g}</option>)}
            </select>
            <select value={`${filters.sortBy||'createdAt'}:${filters.order||'desc'}`}
              onChange={e=>{ const [s,o]=e.target.value.split(':'); setFilter('sortBy',s); setFilter('order',o) }}
              className="input" style={{ cursor:'pointer', width:160 }}>
              <option value="createdAt:desc">Newest first</option>
              <option value="rating:desc">Highest rated</option>
              <option value="title:asc">Title A–Z</option>
            </select>
            {(filters.search||filters.genre) && <button onClick={resetFilters} className="btn-outline" style={{ fontSize:10 }}>✕ Clear</button>}
          </div>

          {loading ? (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(110px,1fr))', gap:'16px 12px' }}>
              {[1,2,3,4,5,6,7,8].map(i=><div key={i}><div className="skel" style={{ height:165, borderRadius:3 }} /><div className="skel" style={{ height:9, marginTop:6, width:'75%' }} /></div>)}
            </div>
          ) : tabMovies.length===0 ? (
            <div style={{ padding:'72px 0', textAlign:'center' }}>
              <p style={{ fontSize:36, marginBottom:16 }}>🎬</p>
              <p style={{ fontSize:16, fontWeight:700, color:'#fff', marginBottom:8 }}>
                {filters.search ? `No results for "${filters.search}"` : 'Nothing here yet'}
              </p>
              <p style={{ fontSize:13, color:'var(--c-text)', marginBottom:24 }}>
                Use <strong style={{ color:'var(--c-green)' }}>Search films</strong> to find and log a movie.
              </p>
              <div style={{ display:'flex', gap:12, justifyContent:'center' }}>
                {filters.search||filters.genre
                  ? <button onClick={resetFilters} className="btn-outline">Clear filters</button>
                  : <button onClick={()=>setSearchOpen(true)} className="btn-green">🔍 Search films</button>
                }
              </div>
            </div>
          ) : (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(110px,1fr))', gap:'20px 12px' }}>
              {tabMovies.map(m=>(
                <PosterCard key={m._id} movie={m} size="md"
                  onEdit={m=>{setEditMovie(m);setLogModal(true)}}
                  onDelete={setDeleteTarget}
                  onMarkWatched={handleMark}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Modals ── */}
      {searchOpen && (
        <MovieSearch onClose={() => setSearchOpen(false)} onSelect={handleTmdbSelect} />
      )}
      {detailMovie && (
        <MovieDetailModal
          tmdbId={detailMovie.id}
          tmdbBasic={detailMovie}
          onClose={() => setDetailMovie(null)}
          onLog={handleLogFromDetail}
        />
      )}
      {logModal && (
        <LogModal movie={editMovie} onClose={()=>{setLogModal(false);setEditMovie(null)}} onSave={handleSave} saving={saving} />
      )}
      {deleteTarget && (
        <DelModal title={deleteTarget.title} onConfirm={handleDelete} onCancel={()=>setDeleteTarget(null)} deleting={deleting} />
      )}
    </div>
  )
}
