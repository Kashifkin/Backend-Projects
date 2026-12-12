import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, LogOut, User, X } from 'lucide-react'
import { useAuth } from '../state/AuthContext'

type Props = {
  className?: string
  showUserIcon?: boolean
}

// Remember the page so the login screen can send the user back to it,
// even if the router state is lost.
function rememberReturnPage(page: string): void {
  try {
    sessionStorage.setItem('redirectAfterLogin', page)
  } catch {
    // Continue if session storage is unavailable.
  }
}

export default function PublicAccountMenu({
  className = 'pd-public-login',
  showUserIcon = false,
}: Props) {
  const { user, loading, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [menuOpen, setMenuOpen] = useState(false)
  const [confirmLogout, setConfirmLogout] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const currentPage =
    location.pathname + location.search + location.hash

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false)
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        if (!loggingOut) setConfirmLogout(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [loggingOut])

  async function handleLogout() {
    if (loggingOut) return

    setLoggingOut(true)

    try {
      rememberReturnPage(currentPage)

      await signOut()

      navigate('/login', {
        replace: true,
        state: { from: currentPage },
      })
    } catch (error) {
      console.error('Could not complete logout:', error)
      setLoggingOut(false)
      setConfirmLogout(false)
    }
  }

  if (loading) return null

  if (!user) {
    return (
      <Link
        to="/login"
        state={{ from: currentPage }}
        onClick={() => rememberReturnPage(currentPage)}
        className={className}
      >
        {showUserIcon && <User size={17} />}
        Login
      </Link>
    )
  }

  return (
    <>
      <div className="pd-account-wrapper" ref={menuRef}>
        <button
          type="button"
          className={`${className} pd-account-trigger`}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(open => !open)}
        >
          {showUserIcon && <User size={17} />}

          <span>{user.username || 'My Account'}</span>

          <ChevronDown
            size={15}
            style={{
              transform: menuOpen ? 'rotate(180deg)' : 'none',
              transition: 'transform 0.2s ease',
            }}
          />
        </button>

        {menuOpen && (
          <div className="pd-account-menu" role="menu">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false)
                setConfirmLogout(true)
              }}
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        )}
      </div>

      {confirmLogout && (
        <div
          className="pd-logout-overlay"
          onMouseDown={event => {
            if (
              event.target === event.currentTarget &&
              !loggingOut
            ) {
              setConfirmLogout(false)
            }
          }}
        >
          <section
            className="pd-logout-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="pd-logout-title"
            aria-describedby="pd-logout-description"
          >
            <button
              type="button"
              className="pd-logout-close"
              aria-label="Close confirmation"
              disabled={loggingOut}
              onClick={() => setConfirmLogout(false)}
            >
              <X size={20} />
            </button>

            <div className="pd-logout-icon">
              <LogOut size={27} />
            </div>

            <h2 id="pd-logout-title">Confirm Logout</h2>

            <p id="pd-logout-description">
              Are you sure you want to log out?
            </p>

            <div className="pd-logout-actions">
              <button
                type="button"
                className="pd-logout-cancel"
                disabled={loggingOut}
                onClick={() => setConfirmLogout(false)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="pd-logout-confirm"
                disabled={loggingOut}
                onClick={() => void handleLogout()}
              >
                <LogOut size={16} />
                {loggingOut ? 'Logging out…' : 'Yes, Log Out'}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}