// src/pages/RegisterPage.jsx
// ── FIXED: Field component moved OUTSIDE RegisterPage so React doesn't
//    remount it on every keystroke (was causing focus-loss bug).
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext.jsx'

const RULES = [
  { test: p => p.length >= 6,       label: 'At least 6 characters' },
  { test: p => /[A-Za-z]/.test(p),  label: 'Contains a letter'     },
  { test: p => /[0-9]/.test(p),     label: 'Contains a number'     },
]

const LBL_STYLE = {
  display: 'block', fontSize: 11, fontWeight: 700,
  textTransform: 'uppercase', letterSpacing: '0.07em',
  color: 'var(--c-text-dim)', marginBottom: 6,
}

export default function RegisterPage() {
  const [form, setForm]         = useState({ name: '', email: '', password: '' })
  const [errors, setErrors]     = useState({})
  const [loading, setLoading]   = useState(false)
  const [apiError, setApiError] = useState('')
  const [showPass, setShowPass] = useState(false)
  const { register }            = useAppContext()
  const navigate                = useNavigate()

  const handle = e => {
    const { name, value } = e.target
    setForm(f  => ({ ...f,  [name]: value }))
    setErrors(er => ({ ...er, [name]: '' }))
    setApiError('')
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim())  e.name  = 'Name is required'
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email'
    const failedRule = RULES.find(r => !r.test(form.password))
    if (failedRule) e.password = failedRule.label
    return e
  }

  const submit = async e => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    try {
      await register({
        name:     form.name.trim(),
        email:    form.email.trim().toLowerCase(),
        password: form.password,
      })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setApiError(err.response?.data?.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const passedRules = RULES.filter(r => r.test(form.password)).length
  const strengthColor = ['', '#f55', '#f5a623', 'var(--c-green)'][passedRules] || 'var(--c-green)'

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--c-bg)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px',
    }}>
      <div style={{ width: '100%', maxWidth: 400 }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Link to="/" style={{ fontSize: 22, fontWeight: 900, color: 'var(--c-green)', letterSpacing: '-0.01em', textDecoration: 'none' }}>
            CINETRACK
          </Link>
          <p style={{ marginTop: 8, fontSize: 13, color: 'var(--c-text)' }}>Create a free account</p>
        </div>

        {/* Card */}
        <div style={{ background: 'var(--c-bg-raise)', border: '1px solid var(--c-border)', borderRadius: 5, padding: 28 }}>

          {/* API error */}
          {apiError && (
            <div style={{ background: 'rgba(220,50,50,0.1)', border: '1px solid rgba(220,50,50,0.35)', borderRadius: 3, padding: '9px 12px', fontSize: 12, color: '#f77', marginBottom: 18 }}>
              {apiError}
            </div>
          )}

          <form onSubmit={submit} noValidate>

            {/* ── Name ── */}
            <div style={{ marginBottom: 16 }}>
              <label style={LBL_STYLE}>Username</label>
              <input
                id="reg-name"
                name="name"
                type="text"
                value={form.name}
                onChange={handle}
                placeholder="Your name"
                className="input"
                autoComplete="name"
                autoFocus
                style={errors.name ? { borderColor: '#f55' } : {}}
              />
              {errors.name && <p style={{ fontSize: 11, color: '#f77', marginTop: 5 }}>{errors.name}</p>}
            </div>

            {/* ── Email ── */}
            <div style={{ marginBottom: 16 }}>
              <label style={LBL_STYLE}>Email</label>
              <input
                id="reg-email"
                name="email"
                type="email"
                value={form.email}
                onChange={handle}
                placeholder="you@example.com"
                className="input"
                autoComplete="email"
                style={errors.email ? { borderColor: '#f55' } : {}}
              />
              {errors.email && <p style={{ fontSize: 11, color: '#f77', marginTop: 5 }}>{errors.email}</p>}
            </div>

            {/* ── Password ── */}
            <div style={{ marginBottom: 20 }}>
              <label style={LBL_STYLE}>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="reg-password"
                  name="password"
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={handle}
                  placeholder="Min 6 chars + number"
                  className="input"
                  autoComplete="new-password"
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

              {/* Strength bar */}
              {form.password.length > 0 && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ display: 'flex', gap: 4, marginBottom: 5 }}>
                    {[1, 2, 3].map(i => (
                      <div key={i} style={{
                        flex: 1, height: 3, borderRadius: 2,
                        background: i <= passedRules ? strengthColor : 'var(--c-border)',
                        transition: 'background 0.25s',
                      }} />
                    ))}
                  </div>
                  <p style={{ fontSize: 10, color: strengthColor, transition: 'color 0.25s' }}>
                    {['', 'Weak', 'Fair', 'Strong'][passedRules]}
                  </p>
                </div>
              )}

              {errors.password && <p style={{ fontSize: 11, color: '#f77', marginTop: 5 }}>{errors.password}</p>}
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn-green"
              disabled={loading}
              style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '10px', opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
            >
              {loading ? <><span className="spinner" /> Creating account…</> : 'Create account'}
            </button>
          </form>

          <p style={{ fontSize: 11, color: 'var(--c-text-dim)', textAlign: 'center', marginTop: 16 }}>
            By creating an account you agree to our terms of service.
          </p>
        </div>

        <p style={{ textAlign: 'center', marginTop: 16, fontSize: 12, color: 'var(--c-text)' }}>
          Already a member?{' '}
          <Link to="/login" style={{ color: 'var(--c-green)', textDecoration: 'none', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
