// src/pages/LoginPage.jsx
import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAppContext } from '../context/AppContext.jsx'

const LBL_STYLE = {
  display: 'block', fontSize: 11, fontWeight: 700,
  textTransform: 'uppercase', letterSpacing: '0.07em',
  color: 'var(--c-text-dim)', marginBottom: 6,
}

export default function LoginPage() {
  const [form, setForm]         = useState({ email: '', password: '' })
  const [errors, setErrors]     = useState({})
  const [loading, setLoading]   = useState(false)
  const [apiError, setApiError] = useState('')
  const [showPass, setShowPass] = useState(false)
  const { login }               = useAppContext()
  const navigate                = useNavigate()
  const location                = useLocation()
  const from                    = location.state?.from?.pathname || '/dashboard'

  const handle = e => {
    const { name, value } = e.target
    setForm(f  => ({ ...f,  [name]: value }))
    setErrors(er => ({ ...er, [name]: '' }))
    setApiError('')
  }

  const validate = () => {
    const e = {}
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email'
    if (!form.password) e.password = 'Password is required'
    return e
  }

  const submit = async e => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    try {
      await login({ email: form.email.trim().toLowerCase(), password: form.password })
      navigate(from, { replace: true })
    } catch (err) {
      setApiError(err.response?.data?.message || 'Incorrect email or password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--c-bg)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px',
    }}>
      <div style={{ width: '100%', maxWidth: 380 }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Link to="/" style={{ fontSize: 22, fontWeight: 900, color: 'var(--c-green)', letterSpacing: '-0.01em', textDecoration: 'none' }}>
            CINETRACK
          </Link>
          <p style={{ marginTop: 8, fontSize: 13, color: 'var(--c-text)' }}>Sign in to track your films</p>
        </div>

        {/* Card */}
        <div style={{ background: 'var(--c-bg-raise)', border: '1px solid var(--c-border)', borderRadius: 5, padding: 28 }}>

          {/* Redirect hint */}
          {location.state?.from && (
            <div style={{ background: 'rgba(0,224,84,0.06)', border: '1px solid rgba(0,224,84,0.2)', borderRadius: 3, padding: '8px 12px', fontSize: 12, color: 'var(--c-green)', marginBottom: 16 }}>
              🔒 Sign in to access that page.
            </div>
          )}

          {/* API error */}
          {apiError && (
            <div style={{ background: 'rgba(220,50,50,0.1)', border: '1px solid rgba(220,50,50,0.35)', borderRadius: 3, padding: '9px 12px', fontSize: 12, color: '#f77', marginBottom: 18 }}>
              {apiError}
            </div>
          )}

          <form onSubmit={submit} noValidate>

            {/* ── Email ── */}
            <div style={{ marginBottom: 16 }}>
              <label style={LBL_STYLE}>Email</label>
              <input
                id="login-email"
                name="email"
                type="email"
                value={form.email}
                onChange={handle}
                placeholder="you@example.com"
                className="input"
                autoComplete="email"
                autoFocus
                style={errors.email ? { borderColor: '#f55' } : {}}
              />
              {errors.email && <p style={{ fontSize: 11, color: '#f77', marginTop: 5 }}>{errors.email}</p>}
            </div>

            {/* ── Password ── */}
            <div style={{ marginBottom: 22 }}>
              <label style={LBL_STYLE}>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="login-password"
                  name="password"
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={handle}
                  placeholder="••••••••"
                  className="input"
                  autoComplete="current-password"
                  style={{ paddingRight: 38, ...(errors.password ? { borderColor: '#f55' } : {}) }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(s => !s)}
                  tabIndex={-1}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer',
                    fontSize: 14, color: 'var(--c-text-dim)', lineHeight: 1,
                  }}
                >{showPass ? '🙈' : '👁'}</button>
              </div>
              {errors.password && <p style={{ fontSize: 11, color: '#f77', marginTop: 5 }}>{errors.password}</p>}
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn-green"
              disabled={loading}
              style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '10px', opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
            >
              {loading ? <><span className="spinner" /> Signing in…</> : 'Sign in'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: 16, fontSize: 12, color: 'var(--c-text)' }}>
          New to CineTrack?{' '}
          <Link to="/register" style={{ color: 'var(--c-green)', textDecoration: 'none', fontWeight: 600 }}>Create an account</Link>
        </p>
      </div>
    </div>
  )
}
