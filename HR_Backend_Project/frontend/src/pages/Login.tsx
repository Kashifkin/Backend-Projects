
import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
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

const RETURN_PATH_KEY = 'pd_return_path'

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

const ADMIN_PATHS = [
  '/dashboard',
  '/employees',
  '/attendance',
  '/departments',
  '/leave-approvals',
  '/recruitment',
  '/payroll',
]

const EMPLOYEE_PATHS = [
  '/my-dashboard',
  '/my-attendance',
  '/my-leave-requests',
  '/profile',
]

function getUserRole(user: unknown): string {
  if (!user || typeof user !== 'object') return ''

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
  if (!user || typeof user !== 'object') return false

  const account = user as AuthUser

  if (
    account.is_employee === false ||
    account.is_hired === false
  ) {
    return false
  }

  const role = getUserRole(user)

  if (['employee', 'staff', 'worker'].includes(role)) {
    return true
  }

  if (role) return false

  return (
    account.is_employee === true ||
    account.is_hired === true ||
    String(account.employment_status || '')
      .trim()
      .toLowerCase() === 'hired'
  )
}

function getSafeInternalPath(from: unknown): string | null {
  let candidate: string | null = null

  if (typeof from === 'string') {
    candidate = from
  } else if (from && typeof from === 'object') {
    const location = from as {
      pathname?: unknown
      search?: unknown
      hash?: unknown
    }

    if (typeof location.pathname === 'string') {
      candidate =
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
    !candidate ||
    !candidate.startsWith('/') ||
    candidate.startsWith('//') ||
    candidate.includes('\\') ||
    /[\r\n]/.test(candidate)
  ) {
    return null
  }

  const pathname = candidate.split(/[?#]/)[0]

  if (
    [
      '/login',
      '/register',
      '/forgot-password',
      '/reset-password',
      '/home-redirect',
    ].includes(pathname)
  ) {
    return null
  }

  return candidate
}

function isPathInWorkspace(
  path: string,
  allowedPaths: string[],
): boolean {
  const pathname = path.split(/[?#]/)[0]

  return allowedPaths.some(
    (allowedPath) =>
      pathname === allowedPath ||
      pathname.startsWith(`${allowedPath}/`),
  )
}

function resolveDestination(
  from: unknown,
  user: unknown,
): string {
  const safePath = getSafeInternalPath(from)

  // Public pages such as Careers, About, and Contact.
  if (
    safePath &&
    !isPathInWorkspace(safePath, PROTECTED_PATHS)
  ) {
    return safePath
  }

  // Admins may return only to an authorized admin workspace route.
  if (isAdminUser(user)) {
    return safePath &&
      isPathInWorkspace(safePath, ADMIN_PATHS)
      ? safePath
      : '/dashboard'
  }

  // Employees may return only to an authorized employee workspace route.
  if (isEmployeeUser(user)) {
    return safePath &&
      isPathInWorkspace(safePath, EMPLOYEE_PATHS)
      ? safePath
      : '/my-dashboard'
  }

  return safePath || '/'
}

export default function Login() {
  const { signIn, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const state = (location.state ?? {}) as LocationState

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const savedPath =
    typeof window !== 'undefined'
      ? sessionStorage.getItem(RETURN_PATH_KEY)
      : null

  const redirectFrom =
    getSafeInternalPath(state.from) ||
    getSafeInternalPath(savedPath)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (busy || loading) return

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

      sessionStorage.removeItem(RETURN_PATH_KEY)

      navigate(destination, { replace: true })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const isSubmitting = busy || loading

  return (
    <main className="auth-page">
      <aside className="auth-story">
        <Link to="/" className="brand">
          <span className="brand-mark">
            <Users size={22} />
          </span>
          <span className="brand-copy">PeopleDesk</span>
        </Link>

        <div className="story-content">
          <span className="pill">
            <span className="status-dot" />
            PEOPLE MANAGEMENT, SIMPLIFIED
          </span>

          <h1>Your people. One workspace.</h1>

          <p>
            Manage attendance, employee information, leave requests,
            and everyday HR tasks in one place.
          </p>

          <div className="story-stats">
            <div>
              <ShieldCheck size={20} />
              <span>Secure people management</span>
            </div>

            <div>
              <Users size={20} />
              <span>Tools for teams and employees</span>
            </div>
          </div>
        </div>

        <div className="story-footer">
          PeopleDesk · People first, always.
        </div>
      </aside>

      <section className="auth-form-side">
        <div className="auth-card">
          <Link to="/" className="mobile-brand">
            <span className="brand-mark">
              <Users size={21} />
            </span>
            <span className="brand-copy">PeopleDesk</span>
          </Link>

          <span className="auth-kicker">WELCOME BACK</span>
          <h2>Sign in to your account</h2>

          <p className="auth-subtitle">
            Enter your details below to continue to PeopleDesk.
          </p>

          {state.message && (
            <div className="alert" role="status">
              {state.message}
            </div>
          )}

          {error && (
            <div className="alert" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={submit}>
            <label htmlFor="username">Username</label>

            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              placeholder="Enter your username"
              value={username}
              onChange={(event) =>
                setUsername(event.target.value)
              }
              required
              disabled={isSubmitting}
            />

            <label htmlFor="password">Password</label>

            <div className="password-field">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                required
                disabled={isSubmitting}
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowPassword((current) => !current)
                }
                aria-label={
                  showPassword ? 'Hide password' : 'Show password'
                }
                aria-pressed={showPassword}
                disabled={isSubmitting}
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>

            <div className="login-forgot-row">
              <Link to="/forgot-password">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              className="primary-button auth-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Signing in...' : 'Sign in'}
              {!isSubmitting && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="auth-bottom">
            Don&apos;t have an account?{' '}
            <Link to="/register">Create an account</Link>
          </p>

          <div className="auth-legal">
            <Link to="/">Back to home</Link>
          </div>
        </div>
      </section>
    </main>
  )
}
