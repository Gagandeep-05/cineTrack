// src/pages/TVPage.jsx
// Browse TV series powered by TMDB
import { useState, useEffect, useCallback } from 'react'
import { getTrendingTV, getPopularTV, getTopRatedTV, getOnAirTV, getTVDetails, getTVGenreList, posterUrl, backdropUrl } from '../services/tmdb.js'

const CATEGORIES = [
  { key: 'trending',   label: '🔥 Trending',      fn: getTrendingTV  },
  { key: 'popular',    label: '⭐ Popular',        fn: getPopularTV   },
  { key: 'top_rated',  label: '🏆 Top Rated',      fn: getTopRatedTV  },
  { key: 'on_air',     label: '📺 On Air Now',     fn: getOnAirTV     },
]

// ── TV Detail Modal ────────────────────────────────────────────────────────
function TVDetailModal({ show, tmdbId, onClose }) {
  const [details, setDetails] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    getTVDetails(tmdbId)
      .then(d => { setDetails(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [tmdbId])

  const d = details
  const b = show
  const name     = d?.name || b?.name
  const poster   = posterUrl(d?.poster_path   || b?.poster_path, 'w342')
  const backdrop = backdropUrl(d?.backdrop_path || b?.backdrop_path, 'w1280')
  const firstAir = (d?.first_air_date || b?.first_air_date || '').slice(0,4)
  const seasons  = d?.number_of_seasons
  const episodes = d?.number_of_episodes
  const genres   = d?.genres?.map(g => g.name).join(', ')
  const overview = d?.overview || b?.overview || ''
  const score    = (d?.vote_average || b?.vote_average)?.toFixed(1)
  const status   = d?.status
  const creator  = d?.created_by?.[0]?.name
  const cast     = d?.credits?.cast?.slice(0,5).map(a=>a.name).join(', ')
  const trailer  = d?.videos?.results?.find(v => v.type==='Trailer' && v.site==='YouTube')
  const similar  = d?.similar?.results?.slice(0,5) || []

  const STATUS_COLOR = { 'Returning Series':'var(--c-green)', 'Ended':'var(--c-text-dim)', 'In Production':'var(--c-blue)' }

  return (
    <div className="modal-backdrop"
      style={{ alignItems:'flex-start', overflowY:'auto', paddingTop:40, paddingBottom:40 }}
      onClick={e => { if (e.target===e.currentTarget) onClose() }}>
      <div onClick={e => e.stopPropagation()}
        style={{ background:'#14181c', border:'1px solid var(--c-border-s)', borderRadius:6, width:'100%', maxWidth:820, overflow:'hidden' }}>

        {/* Backdrop */}
        <div style={{ position:'relative', height:220, background:'#0d1015', overflow:'hidden' }}>
          {backdrop && <img src={backdrop} alt="" style={{ width:'100%', height:'100%', objectFit:'cover', filter:'brightness(0.3) saturate(0.5)' }} />}
          <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, #14181c 0%, transparent 60%)' }} />
          <button onClick={onClose} style={{ position:'absolute', top:12, right:12, background:'rgba(0,0,0,0.5)', border:'1px solid var(--c-border)', borderRadius:'50%', width:32, height:32, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:'#fff', fontSize:14 }}>✕</button>
          <div style={{ position:'absolute', top:12, left:14, background:'rgba(64,188,244,0.15)', border:'1px solid #40bcf4', borderRadius:2, padding:'2px 8px', fontSize:10, fontWeight:700, color:'#40bcf4', textTransform:'uppercase', letterSpacing:'0.08em' }}>TV Series</div>
        </div>

        <div style={{ padding:'0 28px 28px', marginTop:-70, position:'relative', zIndex:1 }}>
          <div style={{ display:'flex', gap:24, alignItems:'flex-end' }}>
            <div style={{ width:110, height:165, borderRadius:4, overflow:'hidden', flexShrink:0, border:'2px solid var(--c-border-s)', background:'var(--c-card)' }}>
              {poster
                ? <img src={poster} alt={name} style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                : <div style={{ width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:28 }}>📺</div>
              }
            </div>
            <div style={{ flex:1, paddingBottom:4 }}>
              {loading
                ? <div className="skel" style={{ height:26, width:220, marginBottom:10 }} />
                : <h2 style={{ fontSize:22, fontWeight:900, color:'#fff', letterSpacing:'-0.02em', lineHeight:1.2 }}>{name}</h2>
              }
              <div style={{ display:'flex', gap:12, marginTop:8, flexWrap:'wrap', alignItems:'center' }}>
                {firstAir && <span style={{ fontSize:12, color:'var(--c-text-dim)' }}>{firstAir}</span>}
                {seasons  && <span style={{ fontSize:12, color:'var(--c-text-dim)' }}>· {seasons} season{seasons!==1?'s':''}</span>}
                {episodes && <span style={{ fontSize:12, color:'var(--c-text-dim)' }}>· {episodes} eps</span>}
                {score    && <span style={{ fontSize:12, color:'var(--c-orange)', fontWeight:700 }}>★ {score} TMDB</span>}
                {status   && <span style={{ fontSize:11, color: STATUS_COLOR[status] || 'var(--c-text-dim)', borderLeft:'1px solid var(--c-border)', paddingLeft:12, fontWeight:600 }}>{status}</span>}
              </div>
              {genres  && <p style={{ fontSize:11, color:'var(--c-text-dim)', marginTop:6 }}>{genres}</p>}
              {creator && <p style={{ fontSize:11, color:'var(--c-text-dim)', marginTop:4 }}>Created by <span style={{ color:'var(--c-text)' }}>{creator}</span></p>}
            </div>
          </div>

          {overview && <p style={{ fontSize:13, color:'var(--c-text)', lineHeight:1.75, marginTop:20 }}>{overview}</p>}
          {cast     && <p style={{ fontSize:11, color:'var(--c-text-dim)', marginTop:12 }}><span style={{ color:'var(--c-white)', fontWeight:600 }}>Cast: </span>{cast}</p>}
          {trailer  && (
            <a href={`https://youtube.com/watch?v=${trailer.key}`} target="_blank" rel="noreferrer"
              style={{ display:'inline-flex', alignItems:'center', gap:6, marginTop:16, fontSize:11, color:'var(--c-green)', fontWeight:700, textDecoration:'none', textTransform:'uppercase', letterSpacing:'0.06em' }}>
              ▶ Watch Trailer
            </a>
          )}

          {similar.length>0 && (
            <div style={{ marginTop:24 }}>
              <p className="section-label" style={{ marginBottom:12 }}>You might also like</p>
              <div style={{ display:'flex', gap:8, overflowX:'auto', paddingBottom:4 }}>
                {similar.map(s => (
                  <div key={s.id} style={{ flexShrink:0, width:70 }}>
                    <div style={{ width:70, height:105, borderRadius:3, overflow:'hidden', background:'var(--c-card)' }}>
                      {s.poster_path
                        ? <img src={posterUrl(s.poster_path,'w92')} alt={s.name} style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                        : <div style={{ width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:14 }}>📺</div>
                      }
                    </div>
                    <p style={{ fontSize:9, color:'var(--c-text-dim)', marginTop:4, lineHeight:1.3, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{s.name}</p>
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

// ── Poster grid ────────────────────────────────────────────────────────────
function TVGrid({ shows, onDetail, loading }) {
  if (loading) return (
    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(130px,1fr))', gap:'20px 12px', marginTop:24 }}>
      {Array.from({length:20}).map((_,i)=>(
        <div key={i}>
          <div className="skel" style={{ height:195, borderRadius:4 }} />
          <div className="skel" style={{ height:9, marginTop:6, width:'70%' }} />
          <div className="skel" style={{ height:8, marginTop:4, width:'40%' }} />
        </div>
      ))}
    </div>
  )
  return (
    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(130px,1fr))', gap:'20px 12px', marginTop:24 }}>
      {shows.map(s => {
        const img   = s.poster_path ? posterUrl(s.poster_path) : null
        const year  = (s.first_air_date||'').slice(0,4)
        const score = s.vote_average?.toFixed(1)
        return (
          <div key={s.id} style={{ cursor:'pointer' }} onClick={()=>onDetail(s)}>
            <div className="poster" style={{ width:'100%', aspectRatio:'2/3' }}>
              {img
                ? <img src={img} alt={s.name} loading="lazy" style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }} />
                : <div className="poster-placeholder-img" style={{ background:'var(--c-card)', height:'100%' }}>📺</div>
              }
              {score && <div className="poster-rating">★ {score}</div>}
              <div className="poster-overlay">
                <p style={{ fontSize:11, fontWeight:600, color:'#fff', lineHeight:1.3 }}>{s.name}</p>
              </div>
            </div>
            <p style={{ marginTop:6, fontSize:12, fontWeight:600, color:'var(--c-white)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{s.name}</p>
            <p style={{ fontSize:11, color:'var(--c-text-dim)' }}>{year}</p>
          </div>
        )
      })}
    </div>
  )
}

// ── Main TV Page ────────────────────────────────────────────────────────────
export default function TVPage() {
  const [activeCategory, setActiveCategory] = useState('trending')
  const [genres,         setGenres]         = useState([])
  const [activeGenreId,  setActiveGenreId]  = useState(null)
  const [shows,          setShows]          = useState([])
  const [loading,        setLoading]        = useState(true)
  const [detailShow,     setDetailShow]     = useState(null)

  useEffect(() => {
    getTVGenreList().then(d => setGenres(d.genres||[])).catch(()=>{})
  }, [])

  useEffect(() => {
    setLoading(true); setShows([])
    const cat = CATEGORIES.find(c => c.key===activeCategory)
    cat?.fn()
      .then(d => setShows(d.results||[]))
      .catch(()=>{})
      .finally(()=>setLoading(false))
  }, [activeCategory])

  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:26, fontWeight:900, color:'#fff', letterSpacing:'-0.03em' }}>TV Series</h1>
        <p style={{ fontSize:13, color:'var(--c-text)', marginTop:4 }}>Browse trending, popular and top-rated TV shows from around the world</p>
      </div>

      {/* Category tabs */}
      <div className="lb-tabs" style={{ marginBottom:20 }}>
        {CATEGORIES.map(c=>(
          <button key={c.key} onClick={()=>setActiveCategory(c.key)}
            className={`lb-tab${activeCategory===c.key?' active':''}`}>{c.label}</button>
        ))}
      </div>

      {/* Genre pills */}
      <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:28 }}>
        {genres.map(g=>(
          <button key={g.id} onClick={()=>setActiveGenreId(i=>i===g.id?null:g.id)}
            style={{
              padding:'4px 12px', borderRadius:20, fontSize:11, fontWeight:600,
              cursor:'pointer', transition:'all 0.15s',
              background: activeGenreId===g.id ? '#40bcf4' : 'var(--c-card)',
              color:      activeGenreId===g.id ? '#000' : 'var(--c-text)',
              border:     activeGenreId===g.id ? '1px solid #40bcf4' : '1px solid var(--c-border)',
            }}>{g.name}</button>
        ))}
      </div>

      {/* Results */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:4 }}>
        <p className="section-label">{CATEGORIES.find(c=>c.key===activeCategory)?.label}</p>
        <p style={{ fontSize:11, color:'var(--c-text-dim)' }}>{loading?'…':`${shows.length} shows`}</p>
      </div>

      <TVGrid
        shows={activeGenreId ? shows.filter(s=>s.genre_ids?.includes(activeGenreId)) : shows}
        onDetail={setDetailShow}
        loading={loading}
      />

      {detailShow && (
        <TVDetailModal show={detailShow} tmdbId={detailShow.id} onClose={()=>setDetailShow(null)} />
      )}
    </div>
  )
}
