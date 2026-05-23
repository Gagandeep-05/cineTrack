// src/layouts/AppLayout.jsx
// Navbar is shown on all pages. LandingPage uses full-width layout,
// authenticated pages use the centred content area.
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'

export default function AppLayout() {
  const { pathname } = useLocation()
  const isLanding = pathname === '/'
  const isAuth    = pathname === '/login' || pathname === '/register'

  return (
    <div style={{ minHeight: '100vh', background: 'var(--c-bg)' }}>
      {/* No navbar on landing (it builds its own) or auth pages */}
      {!isLanding && !isAuth && <Navbar />}
      {isLanding || isAuth ? (
        <Outlet />
      ) : (
        <main style={{ maxWidth: 1280, margin: '0 auto', padding: '28px 20px' }}>
          <Outlet />
        </main>
      )}
    </div>
  )
}
