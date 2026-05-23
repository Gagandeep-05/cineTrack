// src/context/AppContext.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Global Auth Context — the single source of truth for user state.
//
// HOW PROTECTED ROUTES WORK (React side):
// ─────────────────────────────────────────────────────────────────────────────
//
//   AppProvider wraps the entire app. It exposes:
//     • user        — the logged-in user object (or null)
//     • isLoggedIn  — boolean derived from user
//     • loading     — true while we check localStorage on first load
//     • login()     — call this from LoginPage
//     • register()  — call this from RegisterPage
//     • logout()    — call this from Sidebar
//
//   In App.jsx, two route guards read `isLoggedIn`:
//
//     <PrivateRoute>  — wraps dashboard routes
//       isLoggedIn? → render children (dashboard)
//       else        → <Navigate to="/login" />
//
//     <PublicRoute>   — wraps login/register routes
//       isLoggedIn? → <Navigate to="/dashboard" />  (already logged in)
//       else        → render children (form)
//
//   The `loading` flag prevents the redirect flash:
//   Without it, on page refresh the user is briefly null (not yet restored),
//   which would redirect them to /login before /api/auth/me responds.
//   We render a spinner until we know for sure.
//
// HOW SESSION IS RESTORED ON PAGE REFRESH:
// ─────────────────────────────────────────────────────────────────────────────
//   1. localStorage has the token from the last login
//   2. useEffect fires on mount → calls authService.getMe() → GET /api/auth/me
//   3. The request interceptor in api.js automatically attaches the token
//   4. If valid → setUser(data) → isLoggedIn becomes true
//   5. If 401 (expired) → api.js interceptor wipes the token → setUser(null)
// ─────────────────────────────────────────────────────────────────────────────
import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import authService from '../services/authService.js'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)

  // ── Restore session on first load ─────────────────────────────────────────
  useEffect(() => {
    const token = authService.getToken()
    if (!token) { setLoading(false); return }

    authService.getMe()
      .then(userData  => setUser(userData))
      .catch(()       => authService.removeToken()) // expired or invalid token
      .finally(()     => setLoading(false))
  }, [])

  // ── Listen for forced logout (401 from api.js interceptor) ───────────────
  // api.js dispatches 'auth:logout' when any request gets a 401 response.
  // This clears user state so route guards redirect to /login automatically.
  useEffect(() => {
    const handleForcedLogout = () => setUser(null)
    window.addEventListener('auth:logout', handleForcedLogout)
    return () => window.removeEventListener('auth:logout', handleForcedLogout)
  }, [])

  // ── Auth actions ──────────────────────────────────────────────────────────
  // login — called by LoginPage
  const login = useCallback(async (credentials) => {
    const { user: userData } = await authService.login(credentials)
    // authService.login() already saves the token to localStorage
    setUser(userData)
    return userData
  }, [])

  // register — called by RegisterPage
  const register = useCallback(async (formData) => {
    const { user: userData } = await authService.register(formData)
    setUser(userData)
    return userData
  }, [])

  // logout — called by Sidebar or anywhere
  const logout = useCallback(() => {
    authService.logout()   // clears localStorage
    setUser(null)          // clears React state → isLoggedIn becomes false
    // Navigation is handled by the caller (Sidebar navigates to '/')
  }, [])

  // ── Context value ─────────────────────────────────────────────────────────
  const value = {
    user,
    setUser,
    loading,
    isLoggedIn: !!user,
    login,
    register,
    logout,
  }

  // Block rendering until session check is done
  // This prevents the PrivateRoute from briefly redirecting logged-in users
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'var(--c-bg)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
      }}>
        {/* Animated spinner ring */}
        <div style={{
          width: 36, height: 36,
          border: '3px solid var(--c-border)',
          borderTopColor: 'var(--c-green)',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Loading CineTrack…</p>
      </div>
    )
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

// ── Custom hook ───────────────────────────────────────────────────────────────
export function useAppContext() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useAppContext must be used inside <AppProvider>')
  return ctx
}
