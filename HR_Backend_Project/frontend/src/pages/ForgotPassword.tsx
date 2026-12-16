
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Mail } from 'lucide-react'
import { api, errorMessage } from '../api'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    setError('')
    setBusy(true)

    try {
      const response = await api.post('password-reset/request/', {
        email: email.trim(),
      })
      setMessage(
        response.data?.detail ||
          'If an active account matches that email address, a password-reset link will be sent.',
      )
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-form-side">
        <form className="auth-card" onSubmit={submit}>
          <div
            className="brand"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '32px',
            }}
          >
            <div className="brand-mark">P</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <strong style={{ lineHeight: 1.2 }}>PeopleDesk</strong>
              <small style={{ letterSpacing: '1.5px' }}>
                HR MANAGEMENT
              </small>
            </div>
          </div>

          <div className="auth-kicker">ACCOUNT RECOVERY</div>

          <h2 style={{ marginBottom: '10px' }}>Forgot password?</h2>

          <p className="auth-subtitle" style={{ lineHeight: 1.7 }}>
            Enter the email address registered with your account. If it
            matches an active account, we’ll send you a password-reset link.
          </p>

          {error && (
            <div className="alert error" role="alert">
              {error}
            </div>
          )}

          {message && (
            <div className="alert" role="status">
              {message}
            </div>
          )}

          <div style={{ marginTop: '24px', marginBottom: '20px' }}>
            <label
              htmlFor="email"
              style={{ display: 'block', marginBottom: '8px' }}
            >
              Registered email address
            </label>

            
          <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your Gmail address"
                required
                style={{
                  display: 'block',
                  width: '100%',
                  boxSizing: 'border-box',
                  height: '56px',
                  padding: '0 18px',
                  fontSize: '16px',
                  borderRadius: '12px',
                  border: '1px solid #d1d5db',
                  backgroundColor: '#ffffff',
                  color: '#111827',
                  outline: 'none',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                }}
                onFocus={(event) => {
                  event.currentTarget.style.borderColor = '#6366f1'
                  event.currentTarget.style.boxShadow = '0 0 0 3px rgba(99, 102, 241, 0.15)'
                }}
                onBlur={(event) => {
                  event.currentTarget.style.borderColor = '#d1d5db'
                  event.currentTarget.style.boxShadow = 'none'
                }}
              />

          </div>

          <button
            className="primary-button auth-submit"
            type="submit"
            disabled={busy}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              width: '100%',
            }}
          >
            <Mail size={18} />
            {busy ? 'Sending…' : 'Send reset link'}
          </button>

          <div className="auth-bottom" style={{ marginTop: '24px' }}>
            <Link
              to="/login"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <ArrowLeft size={16} />
              Back to sign in
            </Link>
          </div>
        </form>
      </section>
    </div>
  )
}
