// src/App.jsx
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAppContext } from './context/AppContext.jsx'
import AppLayout     from './layouts/AppLayout.jsx'
import LandingPage   from './pages/LandingPage.jsx'
import LoginPage     from './pages/LoginPage.jsx'
import RegisterPage  from './pages/RegisterPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import WatchlistPage from './pages/WatchlistPage.jsx'
import ProfilePage   from './pages/ProfilePage.jsx'
import FilmsPage     from './pages/FilmsPage.jsx'
import TVPage        from './pages/TVPage.jsx'

function PublicRoute({ children }) {
  const { isLoggedIn } = useAppContext()
  return isLoggedIn ? <Navigate to="/dashboard" replace /> : children
}

function PrivateRoute({ children }) {
  const { isLoggedIn } = useAppContext()
  const location = useLocation()
  return isLoggedIn ? children : <Navigate to="/login" state={{ from: location }} replace />
}

function NotFound() {
  return (
    <div style={{ padding: '80px 0', textAlign: 'center' }}>
      <p style={{ fontSize: 64, marginBottom: 16 }}>🎬</p>
      <h1 style={{ fontSize: 24, fontWeight: 800, color: '#fff', marginBottom: 8 }}>404 — Page not found</h1>
      <p style={{ fontSize: 14, color: 'var(--c-text-dim)', marginBottom: 24 }}>The page you're looking for doesn't exist.</p>
      <a href="/" className="btn-green">Go home</a>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        {/* Public pages */}
        <Route path="/"          element={<LandingPage />} />
        <Route path="/films"     element={<FilmsPage />} />
        <Route path="/tv"        element={<TVPage />} />
        <Route path="/login"     element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/register"  element={<PublicRoute><RegisterPage /></PublicRoute>} />

        {/* Authenticated pages */}
        <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
        <Route path="/watchlist" element={<PrivateRoute><WatchlistPage /></PrivateRoute>} />
        <Route path="/profile"   element={<PrivateRoute><ProfilePage /></PrivateRoute>} />

        {/* Catch-all */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
