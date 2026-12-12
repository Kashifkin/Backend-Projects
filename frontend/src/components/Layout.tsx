
import { useEffect, useRef, useState } from 'react'
import {
  Building2,
  LayoutDashboard,
  LogOut,
  Users,
  ShieldCheck,
  CalendarCheck,
  ClipboardList,
  CheckCircle,
  Briefcase,
  Wallet,
  X,
  Menu,
  ChevronDown,
  UserCircle,
} from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'

import { api } from '../api/client'
import { useAuth } from '../state/AuthContext'

type AccountInfo = {
  role?: string | null
  user_type?: string | null
  username?: string
  first_name?: string
  last_name?: string
  profile_picture?: string | null
}

function normalizeRole(user: unknown): string {
  if (!user || typeof user !== 'object') return ''

  const account = user as AccountInfo

  return String(account.role || account.user_type || '')
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, '_')
}

function isManagementUser(user: unknown): boolean {
  return [
    'ADMIN',
    'ADMINISTRATOR',
    'SUPERADMIN',
    'SUPER_ADMIN',
    'HR',
    'HR_ADMIN',
    'HR_MANAGER',
  ].includes(normalizeRole(user))
}

function getDisplayName(user: unknown): string {
  if (!user || typeof user !== 'object') return 'User'

  const account = user as AccountInfo

  return (
    [account.first_name, account.last_name].filter(Boolean).join(' ') ||
    account.username ||
    'User'
  )
}

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part.charAt(0).toUpperCase())
      .join('') || 'U'
  )
}

function getProfileImageURL(path: unknown): string | null {
  if (typeof path !== 'string' || !path.trim()) return null

  if (/^https?:\/\//i.test(path)) return path

  const baseURL = String(
    api.defaults.baseURL || 'http://127.0.0.1:8000/api',
  )

  const serverURL = baseURL.replace(/\/api\/?$/, '').replace(/\/$/, '')

  return `${serverURL}/${path.replace(/^\/+/, '')}`
}

function navLinkClass({ isActive }: { isActive: boolean }) {
  return isActive ? 'active' : ''
}

export default function Layout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const [showSignOutDialog, setShowSignOutDialog] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null)

  const userMenuRef = useRef<HTMLDivElement>(null)

  const account = user as (typeof user & AccountInfo) | null
  const canManage = isManagementUser(user)
  const displayName = getDisplayName(user)
  const username = account?.username || displayName
  const initials = getInitials(displayName)
  const roleLabel = normalizeRole(user) || 'EMPLOYEE'

  // Load the current user's profile picture.
  useEffect(() => {
    let active = true

    if (!user) {
      setProfilePhoto(null)
      return
    }

    api
      .get('/me/')
      .then(response => {
        if (!active) return

        setProfilePhoto(
          getProfileImageURL(response.data?.profile_picture),
        )
      })
      .catch(error => {
        console.error('Could not load profile picture:', error)

        if (active) setProfilePhoto(null)
      })

    return () => {
      active = false
    }
  }, [user])

  // Close the account dropdown when clicking outside or pressing Escape.
  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setUserMenuOpen(false)
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setUserMenuOpen(false)
        setShowSignOutDialog(false)
        setMobileMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  function closeMobileMenu() {
    setMobileMenuOpen(false)
  }

  function openLogoutConfirmation() {
    setUserMenuOpen(false)
    setMobileMenuOpen(false)
    setShowSignOutDialog(true)
  }

  function cancelLogout() {
    if (!isSigningOut) setShowSignOutDialog(false)
  }

  async function confirmLogout() {
    if (isSigningOut) return

    setIsSigningOut(true)

    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Sign out failed:', error)
    } finally {
      setIsSigningOut(false)
      setShowSignOutDialog(false)
      setUserMenuOpen(false)
    }
  }

  return (
    <div className="app-shell">
      {mobileMenuOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={closeMobileMenu}
        />
      )}

      <aside
        className={`sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}
        aria-label="Main sidebar"
      >
        <div className="brand">
          <div className="brand-mark">P</div>

          <div className="brand-copy">
            <strong>PeopleDesk</strong>
            <small>HR MANAGEMENT</small>
          </div>

          <button
            type="button"
            className="sidebar-close"
            aria-label="Close navigation menu"
            onClick={closeMobileMenu}
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-navigation">
          {canManage ? (
            <nav aria-label="HR management navigation">
              <div className="sidebar-section">
                <div className="sidebar-section-label">WORKSPACE</div>

                <NavLink
                  to="/dashboard"
                  end
                  className={navLinkClass}
                  onClick={closeMobileMenu}
                >
                  <LayoutDashboard size={18} />
                  <span>Dashboard</span>
                </NavLink>
              </div>

              <div className="sidebar-section">
                <div className="sidebar-section-label">
                  PEOPLE MANAGEMENT
                </div>

                <NavLink
                  to="/employees"
                  className={navLinkClass}
                  onClick={closeMobileMenu}
                >
                  <Users size={18} />
                  <span>Employees</span>
                </NavLink>

                <NavLink
                  to="/attendance"
                  className={navLinkClass}
                  onClick={closeMobileMenu}
                >
                  <CalendarCheck size={18} />
                  <span>Attendance</span>
                </NavLink>

                <NavLink
                  to="/leave-approvals"
                  className={navLinkClass}
                  onClick={closeMobileMenu}
                >
                  <CheckCircle size={18} />
                  <span>Leave Management</span>
                </NavLink>

                <NavLink
                  to="/departments"
                  className={navLinkClass}
                  onClick={closeMobileMenu}
                >
                  <Building2 size={18} />
                  <span>Departments</span>
                </NavLink>
              </div>

              <div className="sidebar-divider" />

              <div className="sidebar-section">
                <div className="sidebar-section-label">OPERATIONS</div>

                <NavLink
                  to="/recruitment"
                  className={navLinkClass}
                  onClick={closeMobileMenu}
                >
                  <Briefcase size={18} />
                  <span>Recruitment</span>
                </NavLink>

                <NavLink
                  to="/payroll"
                  className={navLinkClass}
                  onClick={closeMobileMenu}
                >
                  <Wallet size={18} />
                  <span>Payroll</span>
                </NavLink>
              </div>
            </nav>
          ) : (
            <nav aria-label="Employee navigation">
              <div className="sidebar-section">
                <div className="sidebar-section-label">MY WORKSPACE</div>

                <NavLink
                  to="/my-dashboard"
                  className={navLinkClass}
                  onClick={closeMobileMenu}
                >
                  <LayoutDashboard size={18} />
                  <span>My Dashboard</span>
                </NavLink>

                <NavLink
                  to="/my-attendance"
                  className={navLinkClass}
                  onClick={closeMobileMenu}
                >
                  <CalendarCheck size={18} />
                  <span>My Attendance</span>
                </NavLink>

                <NavLink
                  to="/my-leave-requests"
                  className={navLinkClass}
                  onClick={closeMobileMenu}
                >
                  <ClipboardList size={18} />
                  <span>My Leave Requests</span>
                </NavLink>
              </div>
            </nav>
          )}
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-account">
            <div className="sidebar-section-label">MY ACCOUNT</div>

            <NavLink
              to="/profile"
              className="sidebar-profile-link"
              onClick={closeMobileMenu}
            >
              <span className="sidebar-profile-avatar">
                {profilePhoto ? (
                  <img
                    src={profilePhoto}
                    alt=""
                    onError={() => setProfilePhoto(null)}
                  />
                ) : (
                  initials
                )}
              </span>

              <span className="sidebar-profile-copy">
                <small style={{ marginLeft: '5px' }}>
                  {displayName}
                </small>
              </span>
            </NavLink>
          </div>

          <div className="security-note">
            <ShieldCheck size={17} />
            <span>Secure workspace</span>
          </div>

          <button
            type="button"
            className="nav-button"
            onClick={openLogoutConfirmation}
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-heading">
            <button
              type="button"
              className="mobile-menu-button"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu size={21} />
            </button>

            <div>
              <span className="eyebrow">PEOPLEDESK / WORKSPACE</span>
              <h1>
                {account?.first_name
                  ? `Welcome, ${account.first_name}`
                  : 'Welcome back'}
              </h1>
            </div>
          </div>

          <div className="user-menu" ref={userMenuRef}>
            <button
              type="button"
              className="user-chip"
              aria-haspopup="menu"
              aria-expanded={userMenuOpen}
              aria-label={`Account menu for ${username}`}
              onClick={() => setUserMenuOpen(open => !open)}
            >
              {profilePhoto ? (
                <img
                  src={profilePhoto}
                  alt=""
                  className="avatar user-photo"
                  onError={() => setProfilePhoto(null)}
                />
              ) : (
                <div className="avatar" aria-hidden="true">
                  {initials}
                </div>
              )}

              <div className="user-chip-info">
                <strong>{username}</strong>
                <small>{roleLabel}</small>
              </div>

              <ChevronDown
                size={16}
                className={`user-menu-chevron ${userMenuOpen ? 'open' : ''}`}
              />
            </button>

            {userMenuOpen && (
              <div className="user-dropdown" role="menu">
                <NavLink
                  to="/profile"
                  role="menuitem"
                  className="user-dropdown-item"
                  onClick={() => setUserMenuOpen(false)}
                >
                  <UserCircle size={17} />
                  <span>My Profile</span>
                </NavLink>

                <button
                  type="button"
                  role="menuitem"
                  className="user-dropdown-item user-dropdown-logout"
                  onClick={openLogoutConfirmation}
                >
                  <LogOut size={17} />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>
      </main>

      {showSignOutDialog && (
        <div
          className="signout-overlay"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              cancelLogout()
            }
          }}
        >
          <section
            className="signout-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="signout-title"
            aria-describedby="signout-description"
          >
            <button
              type="button"
              className="signout-close"
              aria-label="Close confirmation"
              onClick={cancelLogout}
              disabled={isSigningOut}
            >
              <X size={20} />
            </button>

            <div className="signout-icon">
              <LogOut size={26} />
            </div>

            <h2 id="signout-title">Sign out?</h2>

            <p id="signout-description">
              Are you sure you want to sign out of PeopleDesk? You&apos;ll
              need to log in again to access your account.
            </p>

            <div className="signout-actions">
              <button
                type="button"
                className="signout-cancel"
                onClick={cancelLogout}
                disabled={isSigningOut}
              >
                Cancel
              </button>

              <button
                type="button"
                className="signout-confirm"
                onClick={confirmLogout}
                disabled={isSigningOut}
              >
                <LogOut size={17} />
                {isSigningOut ? 'Signing out...' : 'Yes, Sign Out'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
