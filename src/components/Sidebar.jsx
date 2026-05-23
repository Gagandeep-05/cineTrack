// src/components/Sidebar.jsx
// Left navigation sidebar used inside DashboardLayout
import { NavLink, useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext.jsx'

const navItems = [
  { to: '/dashboard',  icon: '⊞', label: 'Dashboard'  },
  { to: '/watchlist',  icon: '🔖', label: 'Watchlist'  },
  { to: '/watched',    icon: '✓',  label: 'Watched'    },
  { to: '/favorites',  icon: '♥',  label: 'Favorites'  },
  { to: '/profile',    icon: '◎',  label: 'Profile'    },
]

function Sidebar({ open, onClose }) {
  const { logout } = useAppContext()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()        // clears localStorage + React state atomically
    navigate('/')   // redirect to landing page
  }

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div className="sidebar-overlay lg:hidden" onClick={onClose} />
      )}

      <aside
        style={{ width: 'var(--sidebar-w)', background: 'var(--bg-surface)', borderRight: '1px solid var(--border)' }}
        className={`
          fixed top-0 left-0 h-full z-50 flex flex-col
          transition-transform duration-300 ease-in-out
          ${open ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:sticky lg:top-0 lg:h-screen lg:flex-shrink-0
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-2 px-5 h-16 border-b" style={{ borderColor: 'var(--border)' }}>
          <span className="text-xl">🎬</span>
          <span className="font-bold text-lg tracking-tight" style={{ color: 'var(--accent)' }}>CineTrack</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 overflow-y-auto">
          <p className="px-5 pb-2 text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
            Menu
          </p>
          {navItems.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) => `
                flex items-center gap-3 px-5 py-3 mx-2 my-0.5 rounded-lg text-sm font-medium
                transition-all duration-150
                ${isActive
                  ? 'text-white'
                  : 'hover:text-white'
                }
              `}
              style={({ isActive }) => isActive
                ? { background: 'rgba(79,142,247,0.15)', color: 'var(--accent)', borderLeft: '3px solid var(--accent)' }
                : { color: 'var(--text-secondary)' }
              }
            >
              <span className="text-base w-5 text-center">{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t" style={{ borderColor: 'var(--border)' }}>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150"
            style={{ color: 'var(--text-secondary)' }}
            onMouseEnter={e => { e.currentTarget.style.color = 'var(--red)'; e.currentTarget.style.background = 'rgba(233,69,96,0.08)' }}
            onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'transparent' }}
          >
            <span className="text-base w-5 text-center">⎋</span>
            Logout
          </button>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
