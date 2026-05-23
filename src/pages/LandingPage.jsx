// src/pages/LandingPage.jsx — Cinematic Letterboxd-style homepage
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { DEMO_MOVIES, HERO_BACKDROPS } from '../data/movies.js'

const NAV_H = 52

// ── Mini top nav for landing page ─────────────────────────────────────────
function LandingNav() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])
  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50, height: NAV_H,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 32px',
      background: scrolled ? 'rgba(15,17,21,0.95)' : 'transparent',
      backdropFilter: scrolled ? 'blur(8px)' : 'none',
      borderBottom: scrolled ? '1px solid var(--c-border)' : 'none',
      transition: 'background 0.3s, backdrop-filter 0.3s',
    }}>
      <span style={{ fontWeight: 900, fontSize: 16, color: 'var(--c-green)', letterSpacing: '-0.01em' }}>CINETRACK</span>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        {[
          { label: 'Films',      to: '/films' },
          { label: 'TV Series',  to: '/tv'    },
        ].map(({ label, to }) => (
          <Link key={to} to={to}
            style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--c-text-dim)', textDecoration: 'none' }}
            onMouseEnter={e => e.currentTarget.style.color = '#fff'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--c-text-dim)'}>{label}</Link>
        ))}
        <Link to="/login"
          style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--c-text)', textDecoration: 'none' }}
          onMouseEnter={e => e.currentTarget.style.color = '#fff'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--c-text)'}>Sign in</Link>
        <Link to="/register" className="btn-green" style={{ fontSize: 10, padding: '5px 12px' }}>Join</Link>
      </div>
    </nav>
  )
}

// ── Hero backdrop with rotating images ────────────────────────────────────
function HeroSection() {
  const [idx, setIdx] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setIdx(i => (i + 1) % HERO_BACKDROPS.length), 6000)
    return () => clearInterval(t)
  }, [])
  const hero = HERO_BACKDROPS[idx]

  return (
    <div style={{ position: 'relative', height: '100vh', minHeight: 600, maxHeight: 900 }}>
      {/* Backdrop */}
      {HERO_BACKDROPS.map((h, i) => (
        <img key={h.movie} src={h.url} alt={h.movie}
          style={{
            position: 'absolute', inset: 0, width: '100%', height: '100%',
            objectFit: 'cover', objectPosition: 'center',
            filter: 'brightness(0.38) saturate(0.55)',
            transition: 'opacity 1.2s ease',
            opacity: i === idx ? 1 : 0,
          }}
        />
      ))}

      {/* Gradients */}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(15,17,21,0.98) 0%, rgba(15,17,21,0.6) 55%, rgba(15,17,21,0) 100%)' }} />
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 280, background: 'linear-gradient(to top, var(--c-bg) 0%, transparent 100%)' }} />

      {/* Content */}
      <div style={{ position: 'relative', zIndex: 10, height: '100%', display: 'flex', alignItems: 'center', padding: '0 5vw', paddingTop: NAV_H }}>
        <div style={{ maxWidth: 560 }}>
          <p className="section-label" style={{ marginBottom: 16, color: 'var(--c-green)' }}>Track. Rate. Share.</p>
          <h1 style={{ fontSize: 'clamp(36px, 5vw, 64px)', fontWeight: 900, color: '#fff', lineHeight: 1.05, letterSpacing: '-0.04em', marginBottom: 20 }}>
            Track films<br />
            you've watched.<br />
            <span style={{ color: 'var(--c-green)' }}>Tell your friends</span><br />
            what's good.
          </h1>
          <p style={{ fontSize: 15, color: 'var(--c-text)', lineHeight: 1.75, marginBottom: 36, maxWidth: 440 }}>
            CineTrack is the definitive home for film lovers. Keep a diary, rate every film, and discover what to watch next.
          </p>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn-green" style={{ fontSize: 13, padding: '11px 26px' }}>Get started — it's free</Link>
            <Link to="/login" style={{ fontSize: 12, color: 'var(--c-text)', textDecoration: 'none', fontWeight: 600 }}
              onMouseEnter={e => e.currentTarget.style.color = '#fff'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--c-text)'}>Sign in →</Link>
          </div>
          {/* Stats */}
          <div style={{ display: 'flex', gap: 36, marginTop: 44, paddingTop: 28, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            {[['120M+','Films logged'],['4.5M+','Members'],['280M+','Ratings']].map(([n,l]) => (
              <div key={l}>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#fff', letterSpacing: '-0.02em' }}>{n}</div>
                <div style={{ fontSize: 10, color: 'var(--c-text-dim)', marginTop: 2, textTransform: 'uppercase', letterSpacing: '0.07em' }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Rotating backdrop label */}
        <div style={{ position: 'absolute', bottom: 120, right: '5vw', textAlign: 'right' }}>
          <p style={{ fontSize: 9, color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>Featured</p>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', fontWeight: 600, marginTop: 2 }}>{hero.movie}</p>
        </div>
      </div>
    </div>
  )
}

// ── Poster shelf section ──────────────────────────────────────────────────
function PosterShelf({ title, label, movies }) {
  return (
    <div className="shelf-section">
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
          {label && <span className="section-label">{label}</span>}
          {title && <span className="section-title">{title}</span>}
        </div>
        <a href="#" style={{ fontSize: 10, color: 'var(--c-text-dim)', textDecoration: 'none', textTransform: 'uppercase', letterSpacing: '0.09em', fontWeight: 700 }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--c-green)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--c-text-dim)'}>More →</a>
      </div>
      <div className="poster-shelf">
        {movies.map(m => (
          <div key={m._id} style={{ flexShrink: 0 }}>
            <div className="poster" style={{ width: 120, height: 180 }}>
              <img src={m.poster} alt={m.title} loading="lazy" onError={e => { e.currentTarget.style.display='none'; e.currentTarget.nextSibling.style.display='flex' }} />
              <div className="poster-placeholder-img" style={{ display: 'none', background: 'var(--c-card)' }}>🎬</div>
              {m.rating && <div className="poster-rating">★ {m.rating}</div>}
              <div className="poster-overlay">
                <p style={{ fontSize: 10, fontWeight: 600, color: 'rgba(255,255,255,0.9)', lineHeight: 1.3 }}>{m.title}</p>
              </div>
            </div>
            <p style={{ marginTop: 5, fontSize: 11, fontWeight: 600, color: 'var(--c-white)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 120 }}>{m.title}</p>
            <p style={{ fontSize: 10, color: 'var(--c-text-dim)' }}>{m.releaseYear}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Main landing ──────────────────────────────────────────────────────────
export default function LandingPage() {
  const trending = DEMO_MOVIES.slice(0, 10)
  const recent   = DEMO_MOVIES.filter(m => m.status === 'watched').slice(0, 8)
  const watchlist = DEMO_MOVIES.filter(m => m.status === 'plan_to_watch').slice(0, 8)

  return (
    <div style={{ background: 'var(--c-bg)', minHeight: '100vh' }}>
      <LandingNav />
      <HeroSection />

      {/* ── Content rows ── */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '52px 32px 64px' }}>
        <PosterShelf label="Popular this week" movies={trending} />
        <PosterShelf label="Recently reviewed" movies={recent} />
        <PosterShelf label="Popular lists"     movies={watchlist} />

        {/* ── Feature strip ── */}
        <hr className="divider" style={{ margin: '48px 0' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 48 }}>
          {[
            { icon: '✦', title: "Track every film you've ever watched", body: 'Keep a personal diary with dates, ratings, and reviews. Your complete film history in one place.' },
            { icon: '♥', title: 'Discover great films through friends', body: 'See what people you follow are watching. Find your next favourite film through the people you trust.' },
            { icon: '★', title: 'Share reviews and make lists', body: 'Write micro-reviews, build thematic lists, and share your taste with the world.' },
          ].map(f => (
            <div key={f.title}>
              <span style={{ fontSize: 18, color: 'var(--c-green)', display: 'block', marginBottom: 14 }}>{f.icon}</span>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 10, lineHeight: 1.4 }}>{f.title}</h3>
              <p style={{ fontSize: 13, color: 'var(--c-text)', lineHeight: 1.75 }}>{f.body}</p>
            </div>
          ))}
        </div>

        {/* ── CTA ── */}
        <div style={{ textAlign: 'center', marginTop: 72, padding: '48px 0', borderTop: '1px solid var(--c-border)' }}>
          <h2 style={{ fontSize: 30, fontWeight: 900, color: '#fff', letterSpacing: '-0.03em', marginBottom: 16 }}>
            Start tracking your films today.
          </h2>
          <p style={{ fontSize: 14, color: 'var(--c-text)', marginBottom: 28 }}>Free forever. No credit card required.</p>
          <Link to="/register" className="btn-green" style={{ fontSize: 13, padding: '11px 32px' }}>Create a free account</Link>
        </div>
      </div>

      {/* Footer */}
      <div style={{ borderTop: '1px solid var(--c-border)', padding: '20px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontWeight: 900, fontSize: 12, color: 'var(--c-green)' }}>CINETRACK</span>
        <span style={{ fontSize: 11, color: 'var(--c-text-dim)' }}>© 2026 · Built with MERN Stack</span>
      </div>
    </div>
  )
}
