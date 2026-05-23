// src/services/api.js
// ─────────────────────────────────────────────────────────────────────────────
// Pre-configured Axios instance — the single HTTP client for the whole app.
//
// HOW JWT IS SENT ON EVERY REQUEST:
// ─────────────────────────────────────────────────────────────────────────────
//   The request interceptor runs BEFORE every HTTP call:
//
//   1. Reads the token from localStorage
//   2. If found, adds the header:
//        Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJpZCI6Ii4uLiJ9.signature
//   3. The Express `protect` middleware on the backend reads this header,
//      verifies the signature with JWT_SECRET, and attaches req.user
//
//   This means once the user logs in, every API call is automatically
//   authenticated — you never have to pass the token manually.
//
// HOW EXPIRED TOKENS ARE HANDLED:
// ─────────────────────────────────────────────────────────────────────────────
//   The response interceptor catches every error response.
//   If status === 401 (Unauthorized):
//     1. Remove the stale token from localStorage
//     2. Dispatch a custom DOM event 'auth:logout'
//     3. AppContext listens for that event → clears user state → route guards
//        redirect the user to /login automatically
//
//   We use a DOM event (instead of importing context) because this file
//   is plain JavaScript — it can't use React hooks.
// ─────────────────────────────────────────────────────────────────────────────
import axios from 'axios'
import authService from './authService.js'

const api = axios.create({
  // In dev: Vite proxies /api → http://localhost:5000 (see vite.config.js)
  // In production: set VITE_API_URL to your deployed backend URL
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000, // 10 second timeout — prevents requests hanging forever
})

// ── Request interceptor — attach JWT ─────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = authService.getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// ── Response interceptor — handle global errors ───────────────────────────────
api.interceptors.response.use(
  (response) => response, // pass through successful responses unchanged

  (error) => {
    const status = error.response?.status

    if (status === 401) {
      // Token expired or invalid
      // 1. Remove the stale token from localStorage
      authService.removeToken()

      // 2. Signal AppContext to clear user state.
      //    We use a custom DOM event because this file has no access to React context.
      //    AppContext listens for this event via a useEffect.
      window.dispatchEvent(new Event('auth:logout'))

      // 3. Don't redirect here — let the route guards in App.jsx handle navigation
      //    (they re-render when user becomes null → <Navigate to="/login" />)
    }

    return Promise.reject(error)
  },
)

export default api
