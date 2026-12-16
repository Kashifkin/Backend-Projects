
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
import {
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../state/AuthContext'

type Account = {
  id?: number
  username?: string
  first_name?: string
  last_name?: string
  email?: string
  role?: string
  user_type?: string
  is_employee?: boolean
  is_hired?: boolean
  employment_status?: string
  profile_picture?: string | null
}

const RETURN_PATH_KEY = 'pd_return_path'

export default function Layout() {
  const { user, loading, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null)
  const [loggingOut, setLoggingOut] = useState(false)

  const accountMenuRef = useRef<HTMLDivElement>(null)
  const account = (user ?? {}) as Account

  const username =
    account.username?.trim() ||
    account.first_name?.trim() ||
    account.email?.trim() ||
    'Account'

  const fullName =
    `${account.first_name ?? ''} ${account.last_name ?? ''}`.trim() ||
    account.username?.trim() ||
    account.email?.trim() ||
    'Account'

  const role = String(
    account.role || account.user_type || '',
  )
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')

  const isEmployee =
    account.is_employee !== undefined
      ? account.is_employee
      : account.is_hired !== undefined
        ? account.is_hired
        : account.employment_status?.toLowerCase() === 'hired'

  const canManage = [
    'admin',
    'administrator',
    'superadmin',
    'super_admin',
    'hr',
    'hr_admin',
    'hr_manager',
    'manager',
  ].includes(role)

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target as Node)
      ) {
        setAccountMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [])

  useEffect(() => {
    let active = true

    async function loadProfilePhoto() {
      if (!user) {
        setProfilePhoto(null)
        return
      }

      const currentPicture = (user as Account).profile_picture

      if (currentPicture) {
        setProfilePhoto(currentPicture)
      }

      try {
        const response = await api.get<Account>('me/')

        if (active) {
          setProfilePhoto(response.data.profile_picture || null)
        }
      } catch {
        if (active && !currentPicture) {
          setProfilePhoto(null)
        }
      }
    }

    void loadProfilePhoto()

    return () => {
      active = false
    }
  }, [user])

  async function confirmLogout() {
    if (loggingOut) return

    setLoggingOut(true)

    const currentPath =
      location.pathname + location.search + location.hash

    try {
      // Save the page before clearing the authenticated session.
      if (
        currentPath.startsWith('/') &&
        !currentPath.startsWith('//') &&
        !currentPath.startsWith('/login') &&
        !currentPath.startsWith('/register')
      ) {
        sessionStorage.setItem(RETURN_PATH_KEY, currentPath)
      }

      await signOut()

      setLogoutDialogOpen(false)
      setAccountMenuOpen(false)
      setSidebarOpen(false)

      navigate('/login', {
        replace: true,
        state: { from: currentPath },
      })
    } finally {
      setLoggingOut(false)
    }
  }

  function openLogoutDialog() {
    setAccountMenuOpen(false)
    setSidebarOpen(false)
    setLogoutDialogOpen(true)
  }

  function closeLogoutDialog() {
    if (!loggingOut) {
      setLogoutDialogOpen(false)
    }
  }

  function closeSidebar() {
    setSidebarOpen(false)
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `sidebar-link${isActive ? ' active' : ''}`

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          onClick={closeSidebar}
          aria-label="Close navigation"
        />
      )}

      <aside className={`sidebar${sidebarOpen ? ' mobile-open' : ''}`}>
        <div className="sidebar-header">
          <NavLink
            to="/dashboard"
            className="brand"
            onClick={closeSidebar}
          >
            <span className="brand-icon">
              <Building2 size={23} />
            </span>
            <span>PeopleDesk</span>
          </NavLink>

          <button
            type="button"
            className="sidebar-close"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <div className="sidebar-section-label">WORKSPACE</div>

          <NavLink
            to="/dashboard"
            className={navLinkClass}
            onClick={closeSidebar}
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </NavLink>

          {canManage && (
            <>
              <div className="sidebar-section-label">MANAGEMENT</div>

              <NavLink to="/employees" className={navLinkClass} onClick={closeSidebar}>
                <Users size={20} />
                <span>Employees</span>
              </NavLink>

              <NavLink to="/departments" className={navLinkClass} onClick={closeSidebar}>
                <Building2 size={20} />
                <span>Departments</span>
              </NavLink>

              <NavLink to="/attendance" className={navLinkClass} onClick={closeSidebar}>
                <CalendarCheck size={20} />
                <span>Attendance</span>
              </NavLink>

              <NavLink to="/leave-approvals" className={navLinkClass} onClick={closeSidebar}>
                <ClipboardList size={20} />
                <span>Leave Requests</span>
              </NavLink>

              <NavLink to="/payroll" className={navLinkClass} onClick={closeSidebar}>
                <Wallet size={20} />
                <span>Payroll</span>
              </NavLink>

              <NavLink to="/recruitment" className={navLinkClass} onClick={closeSidebar}>
                <Briefcase size={20} />
                <span>Recruitment</span>
              </NavLink>

              <NavLink to="/leave-approvals" className={navLinkClass} onClick={closeSidebar}>
                <CheckCircle size={20} />
                <span>Approvals</span>
              </NavLink>

              <NavLink to="/security" className={navLinkClass} onClick={closeSidebar}>
                <ShieldCheck size={20} />
                <span>Security</span>
              </NavLink>
            </>
          )}

          {isEmployee && (
            <>
              <div className="sidebar-section-label">MY WORK</div>

              <NavLink to="/my-attendance" className={navLinkClass} onClick={closeSidebar}>
                <CalendarCheck size={20} />
                <span>My Attendance</span>
              </NavLink>

              <NavLink to="/my-leave-requests" className={navLinkClass} onClick={closeSidebar}>
                <ClipboardList size={20} />
                <span>My Leave Requests</span>
              </NavLink>

              <NavLink to="/my-dashboard" className={navLinkClass} onClick={closeSidebar}>
                <Wallet size={20} />
                <span>My Dashboard</span>
              </NavLink>
            </>
          )}
        </nav>

        {user && (
          <div className="sidebar-footer">
            <NavLink to="/profile" className="sidebar-user" onClick={closeSidebar}>
              {profilePhoto ? (
                <img src={profilePhoto} alt="" className="sidebar-avatar" />
              ) : (
                <span className="sidebar-avatar-placeholder">
                  <UserCircle size={30} />
                </span>
              )}

              <span className="sidebar-user-info">
                <span className="sidebar-user-name">{fullName}</span>
                <span className="sidebar-user-role">
                  {account.role || account.user_type || 'USER'}
                </span>
              </span>
            </NavLink>

            <button
              type="button"
              className="sidebar-signout"
              onClick={openLogoutDialog}
            >
              <LogOut size={18} />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-heading">
            <button
              type="button"
              className="mobile-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={22} />
            </button>

            <span className="topbar-brand">PeopleDesk</span>
          </div>

          <div className="topbar-right">
            {loading ? (
              <span className="account-loading" aria-label="Loading account" />
            ) : user ? (
              <div className="account-menu" ref={accountMenuRef}>
                <button
                  type="button"
                  className="account-menu-trigger"
                  onClick={() => setAccountMenuOpen((open) => !open)}
                  aria-expanded={accountMenuOpen}
                  aria-haspopup="menu"
                >
                  {profilePhoto ? (
                    <img src={profilePhoto} alt="" className="topbar-avatar" />
                  ) : (
                    <UserCircle size={23} />
                  )}

                  <span className="account-username">{username}</span>

                  <ChevronDown
                    size={16}
                    className={accountMenuOpen ? 'chevron-open' : ''}
                  />
                </button>

                {accountMenuOpen && (
                  <div className="account-dropdown" role="menu">
                    <div className="account-dropdown-header">
                      <strong>{fullName}</strong>
                      {account.email && <span>{account.email}</span>}
                      <small>{account.role || account.user_type || 'USER'}</small>
                    </div>

                    <NavLink
                      to="/profile"
                      role="menuitem"
                      className="account-dropdown-item"
                      onClick={() => setAccountMenuOpen(false)}
                    >
                      <UserCircle size={18} />
                      <span>My Profile</span>
                    </NavLink>

                    <button
                      type="button"
                      role="menuitem"
                      className="account-dropdown-item logout-item"
                      onClick={openLogoutDialog}
                    >
                      <LogOut size={18} />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                className="login-button"
                onClick={() => navigate('/login')}
              >
                Login
              </button>
            )}
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>

      {logoutDialogOpen && (
        <div
          className="signout-overlay"
          onClick={closeLogoutDialog}
          role="presentation"
        >
          <div
            className="signout-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="signout-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="signout-close"
              onClick={closeLogoutDialog}
              aria-label="Close dialog"
              disabled={loggingOut}
            >
              <X size={20} />
            </button>

            <div className="signout-icon">
              <LogOut size={25} />
            </div>

            <h2 id="signout-title">Log out of PeopleDesk?</h2>

            <p>You will need to log in again to access your account.</p>

            <div className="signout-actions">
              <button
                type="button"
                className="signout-cancel"
                onClick={closeLogoutDialog}
                disabled={loggingOut}
              >
                Cancel
              </button>

              <button
                type="button"
                className="signout-confirm"
                onClick={() => void confirmLogout()}
                disabled={loggingOut}
              >
                {loggingOut ? 'Logging out...' : 'Yes, Logout'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
