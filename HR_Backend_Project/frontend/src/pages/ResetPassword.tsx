
import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle, Eye, EyeOff } from 'lucide-react'
import { api, errorMessage } from '../api'
import './ResetPassword.css'
export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const uid = searchParams.get('uid') ?? ''
  const token = searchParams.get('token') ?? ''

  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (!uid || !token) {
      setError('This reset link is incomplete. Request a new one.')
      return
    }

    if (password !== passwordConfirm) {
      setError('The passwords do not match.')
      return
    }

    setBusy(true)

    try {
      await api.post('password-reset/confirm/', {
        uid,
        token,
        password,
        password_confirm: passwordConfirm,
      })

      navigate('/login', {
        replace: true,
        state: { passwordResetSuccess: true },
      })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-page reset-page">
      <section className="auth-form-side">
        <form className="auth-card" onSubmit={submit}>
          <div className="brand">
            <div className="brand-mark">P</div>
            <div>
              <strong>PeopleDesk</strong>
              <small>HR MANAGEMENT</small>
            </div>
          </div>

          <div className="auth-kicker">SECURE YOUR ACCOUNT</div>
          <h2>Set a new password</h2>
          <p className="auth-subtitle">
            Choose a new password for your PeopleDesk account.
          </p>

          {error && (
            <div className="alert error" role="alert">
              {error}
            </div>
          )}

          <label htmlFor="password">New password</label>
          <div className="password-field">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter a new password"
              required
              minLength={8}
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(value => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <label htmlFor="passwordConfirm">Confirm new password</label>
          <div className="password-field">
            <input
              id="passwordConfirm"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              value={passwordConfirm}
              onChange={(event) => setPasswordConfirm(event.target.value)}
              placeholder="Enter the password again"
              required
              minLength={8}
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowConfirm(value => !value)}
              aria-label={showConfirm ? 'Hide password' : 'Show password'}
            >
              {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <p className="auth-subtitle">
            Use a strong password that meets your organization's
            password requirements.
          </p>

          <button
            className="primary-button auth-submit"
            type="submit"
            disabled={busy}
          >
            <CheckCircle size={18} />
            {busy ? 'Updating password…' : 'Reset password'}
          </button>

          <div className="auth-bottom">
            <Link to="/login">
              <ArrowLeft size={16} /> Back to sign in
            </Link>
          </div>
        </form>
      </section>
    </div>
  )
}
