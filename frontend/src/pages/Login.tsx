
import { useState, type FormEvent } from 'react'
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import {
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  Users,
} from 'lucide-react'

import { useAuth } from '../state/AuthContext'
import { errorMessage } from '../api'
import '../styles/auth.css'

type AuthUser = {
  role?: string | null
  user_type?: string | null
  is_employee?: boolean | null
  is_hired?: boolean | null
  employment_status?: string | null
}

type LocationState = {
  from?: unknown
  message?: string
}

const PROTECTED_PATHS = [
  '/dashboard',
  '/employees',
  '/attendance',
  '/departments',
  '/leave-approvals',
  '/recruitment',
  '/payroll',
  '/my-dashboard',
  '/my-attendance',
  '/my-leave-requests',
  '/profile',
]

function getUserRole(user: unknown): string {
  if (!user || typeof user !== 'object') {
    return ''
  }

  const account = user as AuthUser

  return String(account.role || account.user_type || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
}

function isAdminUser(user: unknown): boolean {
  return [
    'admin',
    'administrator',
    'superadmin',
    'super_admin',
    'hr',
    'hr_admin',
    'hr_manager',
  ].includes(getUserRole(user))
}

function isEmployeeUser(user: unknown): boolean {
  if (!user || typeof user !== 'object') {
    return false
  }

  const account = user as AuthUser

  return (
    account.is_employee === true ||
    account.is_hired === true ||
    ['hired', 'active'].includes(
      String(account.employment_status || '')
        .trim()
        .toLowerCase(),
    )
  )
}

function getDefaultDestination(user: unknown): string {
  if (isAdminUser(user)) {
    return '/dashboard'
  }

  if (isEmployeeUser(user)) {
    return '/my-dashboard'
  }

  return '/careers'
}

function getSafeInternalPath(from: unknown): string | null {
  if (typeof from !== 'string') {
    return null
  }

  const destination = from.trim()

  if (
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
    pathname === '/forgot-password'
  ) {
    return null
  }

  return destination
}

function isEmployeeWorkspace(pathname: string): boolean {
  return [
    '/my-dashboard',
    '/my-attendance',
    '/my-leave-requests',
    '/profile',
  ].some(
    path =>
      pathname === path ||
      pathname.startsWith(`${path}/`),
  )
}

function isAdminWorkspace(pathname: string): boolean {
  return [
    '/dashboard',
    '/employees',
    '/attendance',
    '/departments',
    '/leave-approvals',
    '/recruitment',
    '/payroll',
  ].some(
    path =>
      pathname === path ||
      pathname.startsWith(`${path}/`),
  )
}

function resolveDestination(
  from: unknown,
  user: unknown,
): string {
  const savedPath = getSafeInternalPath(from)

  if (isAdminUser(user)) {
    return savedPath && isAdminWorkspace(savedPath.split(/[?#]/)[0])
      ? savedPath
      : '/dashboard'
  }

  if (isEmployeeUser(user)) {
    return savedPath && isEmployeeWorkspace(savedPath.split(/[?#]/)[0])
      ? savedPath
      : '/my-dashboard'
  }

  // Ordinary users can return to public pages, but never
  // to protected employee or HR pages.
  if (savedPath) {
    const pathname = savedPath.split(/[?#]/)[0]

    const protectedPath = PROTECTED_PATHS.some(
      path =>
        pathname === path ||
        pathname.startsWith(`${path}/`),
    )

    if (!protectedPath) {
      return savedPath
    }
  }

  return '/careers'
}

export default function Login() {
  const { user, signIn, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const state = (location.state ?? {}) as LocationState

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // Restore the previous page after login, if one was saved.
  const savedPath =
    typeof window !== 'undefined'
      ? sessionStorage.getItem('pd_return_path')
      : null

  const redirectFrom = state.from || savedPath

  if (loading) {
    return (
      <main className="auth-page">
        <section className="auth-form-side">
          <div className="auth-card" role="status">
            Checking your session...
          </div>
        </section>
      </main>
    )
  }

  // Already authenticated: redirect to the correct destination.
  if (user) {
    return (
      <Navigate
        to={resolveDestination(redirectFrom, user)}
        replace
      />
    )
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (busy) {
      return
    }

    const trimmedUsername = username.trim()

    if (!trimmedUsername || !password) {
      setError('Please enter your username and password.')
      return
    }

    setError('')
    setBusy(true)

    try {
      const signedInUser = await signIn(
        trimmedUsername,
        password,
      )

      const destination = resolveDestination(
        redirectFrom,
        signedInUser,
      )

      sessionStorage.removeItem('pd_return_path')

      navigate(destination, { replace: true })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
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
            Great teams start with{' '}
            <em>better people operations.</em>
          </h1>

          <p>
            A clear, connected workspace for your people, teams,
            and everyday HR workflows.
          </p>

          <div className="story-stats">
            <div>
              <Users />
              <span>
                <strong>One workspace</strong>
                <small>People and teams</small>
              </span>
            </div>

            <div>
              <ShieldCheck />
              <span>
                <strong>Access by role</strong>
                <small>Purpose-built permissions</small>
              </span>
            </div>
          </div>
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

          <div className="auth-kicker">WELCOME BACK</div>

          <h2>Sign in</h2>

          <p className="auth-subtitle">
            Enter your account details to access your workspace.
          </p>

          {typeof state.message === 'string' &&
            state.message && (
              <div className="alert" role="status">
                {state.message}
              </div>
            )}

          {error && (
            <div className="alert error" role="alert">
              {error}
            </div>
          )}

          <label htmlFor="username">Username</label>

          <input
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={event => setUsername(event.target.value)}
            placeholder="Enter your username"
            maxLength={150}
            required
            disabled={busy}
          />

          <label htmlFor="password">Password</label>

          <div className="password-field">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={event => setPassword(event.target.value)}
              placeholder="Enter your password"
              required
              disabled={busy}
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
              aria-pressed={showPassword}
              disabled={busy}
            >
              {showPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>

          <div className="login-forgot-row">
            <Link to="/forgot-password">
              Forgot password?
            </Link>
          </div>

          <button
            className="primary-button auth-submit"
            type="submit"
            disabled={busy}
          >
            {busy ? (
              'Signing in…'
            ) : (
              <>
                Sign in
                <ArrowRight size={18} />
              </>
            )}
          </button>

          <div className="auth-bottom">
            Need an account?{' '}
            <Link
              to="/register"
              state={{
                from: getSafeInternalPath(redirectFrom),
              }}
            >
              Create Account
            </Link>
          </div>
        </form>

        <footer className="auth-legal">
          Secure access to your organization's people data.
        </footer>
      </section>
    </main>
  )
}
