
import { useState } from "react";
import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useAuth } from "../state/AuthContext";
import "./Home.css";

export default function Home() {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const username =
    user?.first_name?.trim() ||
    user?.username?.trim() ||
    "Account";

  const loginLocation = {
    pathname: location.pathname,
    search: location.search,
    hash: location.hash,
  };

  function handleLogout() {
    setAccountMenuOpen(false);
    setLogoutDialogOpen(true);
  }

  async function confirmLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await signOut();
      setLogoutDialogOpen(false);
      navigate("/login", { replace: true });
    } finally {
      setLoggingOut(false);
    }
  }

  function renderAccountButton() {
    if (!user) {
      return (
        <Link
          to="/login"
          state={{ from: loginLocation }}
          className="home-login-button"
        >
          Login <span aria-hidden="true">→</span>
        </Link>
      );
    }

    return (
      <div className="public-account-menu">
        <button
          type="button"
          className="home-login-button"
          onClick={() => setAccountMenuOpen((open) => !open)}
          aria-expanded={accountMenuOpen}
        >
          {username}
        </button>

        {accountMenuOpen && (
          <div className="public-account-dropdown">
            <button type="button" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="home-page" id="top">
      <header className="home-header">
        <nav className="home-navbar" aria-label="Main navigation">
          <Link to="/" className="home-logo" aria-label="PeopleDesk home">
            <span className="logo-icon" aria-hidden="true">
              P
            </span>
            <span>
              People<span className="logo-accent">Desk</span>
            </span>
          </Link>

          <div className="home-nav-links">
            <NavLink to="/" end>
              Home
            </NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/careers">Careers</NavLink>
            <NavLink to="/contact">Contact</NavLink>
          </div>

          {renderAccountButton()}
        </nav>
      </header>

      <main>
        <section className="home-hero">
          <div className="hero-content">
            <div className="hero-label">
              <span className="hero-label-dot" aria-hidden="true" />
              HUMAN RESOURCES, MADE SIMPLE
            </div>

            <h1>
              People first.
              <br />
              <span>Progress always.</span>
            </h1>

            <p className="hero-description">
              Manage your workforce with confidence. PeopleDesk helps
              create a more organized, connected, and people-focused
              workplace through a simple, unified experience.
            </p>

            <div className="hero-buttons">
              <Link
                to={user ? "/home-redirect" : "/login"}
                state={!user ? { from: loginLocation } : undefined}
                className="hero-primary-button"
              >
                {user ? "Go to Workspace" : "Get Started"}{" "}
                <span aria-hidden="true">→</span>
              </Link>

              <Link to="/about" className="hero-secondary-button">
                Discover PeopleDesk
              </Link>
            </div>

            <div className="hero-caption">
              <span className="caption-check" aria-hidden="true">
                ✓
              </span>
              <span>Less paperwork. More time for people.</span>
            </div>
          </div>

          <div
            className="hero-visual"
            aria-label="PeopleDesk workspace preview"
          >
            <div className="preview-card">
              <div className="preview-header">
                <div>
                  <span className="preview-overline">
                    PEOPLEDESK WORKSPACE
                  </span>
                  <h2>Your people overview</h2>
                </div>

                <span className="preview-menu" aria-hidden="true">
                  •••
                </span>
              </div>

              <div className="preview-welcome">
                <div className="preview-welcome-content">
                  <span>WELCOME TO YOUR WORKSPACE</span>
                  <h3>Everything in one place.</h3>
                  <p>A simpler way to support your team.</p>
                </div>

                <div className="welcome-icon" aria-hidden="true">
                  ✳
                </div>
              </div>

              <div className="preview-section-label">
                THE PEOPLEDESK EXPERIENCE
              </div>

              <div className="preview-feature">
                <div
                  className="preview-feature-icon icon-purple"
                  aria-hidden="true"
                >
                  ♧
                </div>

                <div className="preview-feature-text">
                  <h4>Simpler Workflows</h4>
                  <p>Make everyday work easier</p>
                </div>

                <span className="preview-arrow" aria-hidden="true">
                  ↗
                </span>
              </div>

              <div className="preview-feature">
                <div
                  className="preview-feature-icon icon-green"
                  aria-hidden="true"
                >
                  ♡
                </div>

                <div className="preview-feature-text">
                  <h4>People First</h4>
                  <p>Support a connected workplace</p>
                </div>

                <span className="preview-arrow" aria-hidden="true">
                  ↗
                </span>
              </div>

              <div className="preview-feature">
                <div
                  className="preview-feature-icon icon-orange"
                  aria-hidden="true"
                >
                  ↗
                </div>

                <div className="preview-feature-text">
                  <h4>Team Growth</h4>
                  <p>Build a stronger future together</p>
                </div>

                <span className="preview-arrow" aria-hidden="true">
                  ↗
                </span>
              </div>

              <div className="preview-bottom">
                <span className="preview-status-dot" aria-hidden="true" />
                <span>Your team, your workspace.</span>
              </div>
            </div>
          </div>
        </section>

        <section className="home-features">
          <div className="features-heading">
            <span className="section-label">
              BUILT AROUND YOUR PEOPLE
            </span>

            <h2>
              A better workplace.
              <br />
              <span>A stronger team.</span>
            </h2>

            <p>
              Discover how PeopleDesk supports a more organized,
              connected, and people-focused workplace.
            </p>
          </div>

          <div className="features-grid">
            <article className="feature-card">
              <div
                className="feature-card-icon feature-purple"
                aria-hidden="true"
              >
                ♡
              </div>

              <h3>People-Focused Culture</h3>

              <p>
                Encourage collaboration, clear communication, and
                a better experience for everyone on your team.
              </p>
            </article>

            <article className="feature-card">
              <div
                className="feature-card-icon feature-green"
                aria-hidden="true"
              >
                ✳
              </div>

              <h3>Simpler Workflows</h3>

              <p>
                Bring clarity to everyday work, reduce unnecessary
                complexity, and help your team stay organized.
              </p>
            </article>

            <article className="feature-card">
              <div
                className="feature-card-icon feature-orange"
                aria-hidden="true"
              >
                ↗
              </div>

              <h3>Explore Careers</h3>

              <p>
                Discover opportunities to grow your skills,
                share your ideas, and build your future with us.
              </p>

              <Link to="/careers">
                Explore Careers <span aria-hidden="true">→</span>
              </Link>
            </article>
          </div>
        </section>

        <section className="home-cta">
          <div className="home-cta-content">
            <span className="section-label">
              YOUR TEAM DESERVES BETTER
            </span>

            <h2>Make room for better work.</h2>

            <p>
              Create a simpler, more people-focused workplace with PeopleDesk.
            </p>
          </div>

          <Link
            to={user ? "/home-redirect" : "/login"}
            state={!user ? { from: loginLocation } : undefined}
            className="cta-button"
          >
            {user ? "Go to Workspace" : "Login to PeopleDesk"}{" "}
            <span aria-hidden="true">→</span>
          </Link>
        </section>
      </main>

      <footer className="home-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <Link to="/" className="home-logo footer-logo">
              <span className="logo-icon" aria-hidden="true">
                P
              </span>
              <span>
                People<span className="logo-accent">Desk</span>
              </span>
            </Link>

            <p className="footer-description">
              Making workforce management simpler, clearer, and more
              people-focused.
            </p>
          </div>

          <nav className="footer-nav" aria-label="Footer navigation">
            <NavLink to="/" end>
              Home
            </NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/careers">Careers</NavLink>
            <NavLink to="/contact">Contact</NavLink>
          </nav>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} PeopleDesk. All rights reserved.
          </span>

          <a href="#top">Back to top ↑</a>
        </div>
      </footer>

      {logoutDialogOpen && (
        <div
          className="logout-modal-overlay"
          onClick={() => {
            if (!loggingOut) setLogoutDialogOpen(false);
          }}
        >
          <div
            className="logout-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="logout-dialog-title">Confirm Logout</h2>

            <p>Are you sure you want to log out?</p>

            <div className="logout-modal-actions">
              <button
                type="button"
                className="logout-cancel-button"
                disabled={loggingOut}
                onClick={() => setLogoutDialogOpen(false)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="logout-confirm-button"
                disabled={loggingOut}
                onClick={confirmLogout}
              >
                {loggingOut ? "Logging out..." : "Yes, Logout"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
