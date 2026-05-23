// src/components/Navbar.jsx
import { useState, useRef, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext.jsx'

export default function Navbar() {
  const { user, isLoggedIn, logout } = useAppContext()
  const [search, setSearch]     = useState('')
  const [searchOn, setSearchOn] = useState(false)
  const [drop, setDrop]         = useState(false)
  const dropRef                 = useRef()
  const nav                     = useNavigate()

  useEffect(() => {
    const fn = e => { if (dropRef.current && !dropRef.current.contains(e.target)) setDrop(false) }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  const submitSearch = e => {
    e.preventDefault()
    if (search.trim()) { nav(`/search?q=${encodeURIComponent(search)}`); setSearch(''); setSearchOn(false) }
  }

  const doLogout = () => { logout(); nav('/') }

  const LINKS = [
    { to: '/dashboard', l: 'Films'     },
    { to: '/films',     l: 'Browse'    },
    { to: '/tv',        l: 'TV Series' },
    { to: '/watchlist', l: 'Watchlist' },
    { to: '/profile',   l: 'Profile'   },
  ]

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      height: 'var(--nav-h)',
      background: 'rgba(15,17,21,0.96)',
      backdropFilter: 'blur(10px)',
      borderBottom: '1px solid var(--c-border)',
    }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px', height: '100%', display: 'flex', alignItems: 'center', gap: 20 }}>

        {/* Logo */}
        <Link to={isLoggedIn ? '/dashboard' : '/'} style={{ fontWeight: 900, fontSize: 15, color: 'var(--c-green)', letterSpacing: '-0.01em', textDecoration: 'none', flexShrink: 0 }}>
          CINETRACK
        </Link>

        {/* Nav links */}
        <div style={{ display: 'flex' }}>
          {LINKS.map(({ to, l }) => (
            <NavLink key={to} to={to}
              style={({ isActive }) => ({
                padding: '4px 10px', textDecoration: 'none',
                fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em',
                color: isActive ? '#fff' : 'var(--c-text-dim)',
                borderRadius: 3,
                transition: 'color 0.15s',
              })}
            >{l}</NavLink>
          ))}
        </div>

        <div style={{ flex: 1 }} />

        {/* Search */}
        <form onSubmit={submitSearch} style={{ display: 'flex', alignItems: 'center' }}>
          {searchOn ? (
            <input autoFocus value={search} onChange={e => setSearch(e.target.value)}
              onBlur={() => { if (!search) setSearchOn(false) }}
              placeholder="Search films…"
              style={{ width: 200, background: 'var(--c-card)', border: '1px solid var(--c-border-s)', borderRadius: 3, padding: '5px 10px', color: '#fff', fontSize: 12, outline: 'none' }}
            />
          ) : (
            <button type="button" onClick={() => setSearchOn(true)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--c-text-dim)', fontSize: 14, padding: '4px 8px', lineHeight: 1 }}>🔍</button>
          )}
        </form>

        {/* Auth */}
        {isLoggedIn ? (
          <div style={{ position: 'relative' }} ref={dropRef}>
            <button onClick={() => setDrop(o => !o)}
              style={{ display: 'flex', alignItems: 'center', gap: 7, background: 'none', border: 'none', cursor: 'pointer', padding: '3px 6px', borderRadius: 3 }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--c-green)', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 12 }}>
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <span style={{ fontSize: 11, color: 'var(--c-text)', fontWeight: 600 }}>{user?.name?.split(' ')[0]}</span>
              <span style={{ fontSize: 8, color: 'var(--c-text-dim)' }}>▾</span>
            </button>

            {drop && (
              <div style={{ position: 'absolute', right: 0, top: 'calc(100% + 6px)', background: '#1e252d', border: '1px solid var(--c-border-s)', borderRadius: 4, minWidth: 160, padding: '4px 0', zIndex: 200, boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
                {[{to:'/dashboard',l:'Home'},{to:'/profile',l:'Profile'},{to:'/watchlist',l:'Watchlist'}].map(item => (
                  <Link key={item.to} to={item.to} onClick={() => setDrop(false)}
                    style={{ display: 'block', padding: '8px 16px', textDecoration: 'none', fontSize: 12, color: 'var(--c-text)', transition: 'color 0.1s' }}
                    onMouseEnter={e => { e.currentTarget.style.background='var(--c-card)'; e.currentTarget.style.color='#fff' }}
                    onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='var(--c-text)' }}
                  >{item.l}</Link>
                ))}
                <div style={{ margin: '4px 0', borderTop: '1px solid var(--c-border)' }} />
                <button onClick={doLogout}
                  style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 16px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: 'var(--c-text)' }}
                  onMouseEnter={e => { e.currentTarget.style.background='var(--c-card)'; e.currentTarget.style.color='#fff' }}
                  onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='var(--c-text)' }}
                >Sign out</button>
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <Link to="/login" style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--c-text-dim)', textDecoration: 'none' }}
              onMouseEnter={e => e.currentTarget.style.color='#fff'}
              onMouseLeave={e => e.currentTarget.style.color='var(--c-text-dim)'}>Sign in</Link>
            <Link to="/register" className="btn-green" style={{ fontSize: 10, padding: '5px 12px' }}>Join</Link>
          </div>
        )}
      </div>
    </nav>
  )
}
