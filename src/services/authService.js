// src/services/authService.js
// ─────────────────────────────────────────────────────────────────────────────
// Auth-specific API calls, separated from the generic api.js instance.
//
// WHY a dedicated service layer?
//   Controllers and pages should not know about HTTP.
//   They call service functions → service calls API → returns clean data.
//   This makes it easy to swap the API, add caching, or write tests later.
//
// HOW FRONTEND AUTH WORKS (end-to-end):
// ─────────────────────────────────────────────────────────────────────────────
//
//   1. User fills in login form → calls authService.login()
//   2. POST /api/auth/login → backend verifies credentials
//   3. Backend returns { token, data: { _id, name, email } }
//   4. We save token to localStorage (persists across browser tabs & refreshes)
//   5. api.js request interceptor reads the token and adds:
//         Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
//      to EVERY subsequent request automatically
//   6. On next page load, AppContext reads token → calls GET /api/auth/me
//      → restores user session without needing to log in again
//
// HOW JWT IS STORED:
// ─────────────────────────────────────────────────────────────────────────────
//   localStorage.setItem('cinetrack_token', token)
//
//   • Persists across page refreshes and browser restarts
//   • Accessible from any tab on the same origin
//   • Cleared on logout or when the token expires (401 response)
//
//   Alternative: httpOnly cookies (more secure against XSS, harder to set up with CORS)
//   We use localStorage here because it's simpler for a learning project.
// ─────────────────────────────────────────────────────────────────────────────
import api from './api.js'

const TOKEN_KEY = 'cinetrack_token'

const authService = {
  // ── Read/write token ─────────────────────────────────────────────────────
  getToken:    ()       => localStorage.getItem(TOKEN_KEY),
  setToken:    (token)  => localStorage.setItem(TOKEN_KEY, token),
  removeToken: ()       => localStorage.removeItem(TOKEN_KEY),

  // ── API calls ─────────────────────────────────────────────────────────────

  /**
   * Register a new account.
   * Returns: { user, token }
   */
  register: async ({ name, email, password }) => {
    const { data } = await api.post('/auth/register', { name, email, password })
    authService.setToken(data.token)
    return { user: data.data, token: data.token }
  },

  /**
   * Log in with email + password.
   * Returns: { user, token }
   */
  login: async ({ email, password }) => {
    const { data } = await api.post('/auth/login', { email, password })
    authService.setToken(data.token)
    return { user: data.data, token: data.token }
  },

  /**
   * Fetch the current user from the server using the stored token.
   * Called on page load to restore the session.
   * Returns: user object or throws if token is invalid/expired
   */
  getMe: async () => {
    const { data } = await api.get('/auth/me')
    return data.data
  },

  /**
   * Clear session data (client-side only — JWTs are stateless, no server call needed).
   */
  logout: () => {
    authService.removeToken()
  },
}

export default authService
