
import { useState, type FormEvent } from 'react'
import {
  Link,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'

import { api, errorMessage } from '../api'
import '../styles/auth.css'

type LocationState = {
  from?: unknown
}

function getSafeInternalPath(from: unknown): string | null {
  let destination: string | undefined

  if (typeof from === 'string') {
    destination = from.trim()
  } else if (from && typeof from === 'object') {
    const location = from as {
      pathname?: unknown
      search?: unknown
      hash?: unknown
    }

    if (typeof location.pathname === 'string') {
      destination =
        location.pathname +
        (typeof location.search === 'string'
          ? location.search
          : '') +
        (typeof location.hash === 'string'
          ? location.hash
          : '')
    }
  }

  if (
    !destination ||
    !destination.startsWith('/') ||
    destination.startsWith('//') ||
    destination.includes('\\') ||
    /[\r\n]/.test(destination)
  ) {
    return null
  }

  const pathname = destination.split(/[?#]/)[0]

  if (
    pathname === '/login' ||
    pathname === '/register' ||
    pathname === '/home-redirect'
  ) {
    return null
  }

  return destination
}

export default function Register() {
  const navigate = useNavigate()
  const location = useLocation()

  const state = (location.state ?? {}) as LocationState
  const destination = getSafeInternalPath(state.from)

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (busy) return

    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    setBusy(true)

    try {
      await api.post('register/', {
        username: username.trim(),
        email: email.trim(),
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        password,
      })

      // Registration succeeded. Send the user to Login and
      // preserve the original destination for after sign-in.
      navigate('/login', {
        replace: true,
        state: {
          from: destination,
          message:
            'Account created successfully. You can now sign in.',
        },
      })
    } catch (err) {
      setError(errorMessage(err))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-story">
        <Link
          to="/"
          className="brand brand-light"
          aria-label="PeopleDesk home"
        >
          <div className="brand-mark">P</div>
          <div>
            <strong>PeopleDesk</strong>
            <small>HR MANAGEMENT</small>
          </div>
        </Link>

        <div className="story-content">
          <div className="pill">
            <span className="status-dot" />
            PEOPLE, ORGANIZED
          </div>

          <h1>
            Your people journey starts <em>here.</em>
          </h1>

          <p>
            Create your PeopleDesk account to get started with
            your HR workspace.
          </p>
        </div>

        <div className="story-footer">
          PEOPLEDESK HRMS · YOUR PEOPLE, IN FOCUS
        </div>
      </section>

      <section className="auth-form-side">
        <form className="auth-card" onSubmit={submit}>
          <Link
            to="/"
            className="mobile-brand brand"
            aria-label="PeopleDesk home"
          >
            <div className="brand-mark">P</div>
            <div>
              <strong>PeopleDesk</strong>
              <small>HR MANAGEMENT</small>
            </div>
          </Link>

          <div className="auth-kicker">GET STARTED</div>

          <h2>Create Account</h2>

          <p className="auth-subtitle">
            Enter your details to create your account.
          </p>

          {error && (
            <div className="alert error" role="alert">
              {error}
            </div>
          )}

          <label htmlFor="register-username">Username</label>
          <input
            id="register-username"
            name="username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={event => setUsername(event.target.value)}
            required
            maxLength={150}
            disabled={busy}
            placeholder="Choose a username"
          />

          <label htmlFor="register-email">Email</label>
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={event => setEmail(event.target.value)}
            disabled={busy}
            placeholder="Enter your email"
          />

          <label htmlFor="register-first-name">First name</label>
          <input
            id="register-first-name"
            name="first_name"
            type="text"
            autoComplete="given-name"
            value={firstName}
            onChange={event => setFirstName(event.target.value)}
            disabled={busy}
            placeholder="Enter your first name"
          />

          <label htmlFor="register-last-name">Last name</label>
          <input
            id="register-last-name"
            name="last_name"
            type="text"
            autoComplete="family-name"
            value={lastName}
            onChange={event => setLastName(event.target.value)}
            disabled={busy}
            placeholder="Enter your last name"
          />

          <label htmlFor="register-password">Password</label>
          <div className="password-field">
            <input
              id="register-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={event => setPassword(event.target.value)}
              required
              minLength={8}
              disabled={busy}
              placeholder="Create a password"
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() =>
                setShowPassword(current => !current)
              }
              aria-label={
                showPassword ? 'Hide password' : 'Show password'
              }
              disabled={busy}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <label htmlFor="register-confirm-password">
            Confirm password
          </label>

          <div className="password-field">
            <input
              id="register-confirm-password"
              name="confirm_password"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={event =>
                setConfirmPassword(event.target.value)
              }
              required
              disabled={busy}
              placeholder="Enter your password again"
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() =>
                setShowConfirmPassword(current => !current)
              }
              aria-label={
                showConfirmPassword
                  ? 'Hide confirmation password'
                  : 'Show confirmation password'
              }
              disabled={busy}
            >
              {showConfirmPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>

          <button
            className="primary-button auth-submit"
            type="submit"
            disabled={busy}
          >
            {busy ? (
              'Creating account…'
            ) : (
              <>
                Create Account <ArrowRight size={18} />
              </>
            )}
          </button>

          <div className="auth-bottom">
            Already have an account?{' '}
            <Link
              to="/login"
              state={{ from: destination }}
            >
              Sign in
            </Link>
          </div>
        </form>

        <footer className="auth-legal">
          Secure access to your organization's people data.
        </footer>
      </section>
    </div>
  )
}
