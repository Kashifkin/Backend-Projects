import { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useAuth } from "../state/AuthContext";
import "./About.css";

const values = [
  {
    number: "01",
    icon: "♡",
    title: "People First",
    description:
      "We put people at the center of everything we do and support positive employee experiences.",
  },
  {
    number: "02",
    icon: "✦",
    title: "Simplicity",
    description:
      "We believe everyday work should be easier to understand, organize, and manage.",
  },
  {
    number: "03",
    icon: "↗",
    title: "Collaboration",
    description:
      "We value open communication and teamwork to help create stronger workplaces.",
  },
  {
    number: "04",
    icon: "◎",
    title: "Continuous Growth",
    description:
      "We keep looking for better ways to help organizations and their people succeed.",
  },
];

export default function About() {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const accountMenuRef = useRef<HTMLDivElement>(null);

  const username =
    user?.first_name?.trim() ||
    user?.username?.trim() ||
    "Account";

  const loginLocation = {
    pathname: location.pathname,
    search: location.search,
    hash: location.hash,
  };

  /* Close the account dropdown on outside click or Escape */
  useEffect(() => {
    if (!accountMenuOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setAccountMenuOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [accountMenuOpen]);

  /* Close the logout dialog on Escape (unless a logout is in progress) */
  useEffect(() => {
    if (!logoutDialogOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !loggingOut) {
        setLogoutDialogOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [logoutDialogOpen, loggingOut]);

  function handleLogoutClick() {
    setAccountMenuOpen(false);
    setLogoutDialogOpen(true);
  }

  
async function confirmLogout() {
  if (loggingOut) return;

  setLoggingOut(true);

  const currentPath =
    location.pathname + location.search + location.hash;

  try {
    // Save the page so Login.tsx can restore it after login.
    sessionStorage.setItem("pd_return_path", currentPath);

    await signOut();

    setLogoutDialogOpen(false);

    navigate("/login", {
      replace: true,
      state: { from: currentPath },
    });
  } catch (error) {
    console.error("Logout failed:", error);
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
          className="about-login-button"
        >
          Login <span aria-hidden="true">→</span>
        </Link>
      );
    }

    return (
      <div className="about-account-menu" ref={accountMenuRef}>
        <button
          type="button"
          className="about-account-button"
          aria-haspopup="menu"
          aria-expanded={accountMenuOpen}
          onClick={() => setAccountMenuOpen((open) => !open)}
        >
          {username}
        </button>

        {accountMenuOpen && (
          <div className="about-account-dropdown" role="menu">
            <button
              type="button"
              role="menuitem"
              onClick={handleLogoutClick}
            >
              Logout
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="about-page" id="top">
      {/* HEADER */}
      <header className="about-header">
        <nav className="about-navbar" aria-label="Main navigation">
          <Link to="/" className="about-logo" aria-label="PeopleDesk home">
            <span className="about-logo-icon" aria-hidden="true">
              P
            </span>
            <span>
              People<span className="about-logo-accent">Desk</span>
            </span>
          </Link>

          <div className="about-nav-links">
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
        {/* HERO SECTION */}
        <section className="about-hero">
          <div className="about-hero-content">
            <span className="about-eyebrow">GET TO KNOW US</span>

            <h1>
              Better work
              <br />
              starts with <span>people.</span>
            </h1>

            <p>
              PeopleDesk brings people and everyday workplace activities
              together in an organized experience. We aim to make workforce
              management simpler, clearer, and more human.
            </p>

            <div className="about-hero-actions">
              <Link to="/contact" className="about-primary-button">
                Talk to Our Team
                <span aria-hidden="true">→</span>
              </Link>

              <Link to="/careers" className="about-secondary-button">
                Join Our Team
              </Link>
            </div>

            <div className="about-hero-note">
              <span className="about-note-check" aria-hidden="true">
                ✓
              </span>
              <span>Designed around people, built for better work.</span>
            </div>
          </div>

          {/* PHILOSOPHY CARD */}
          <div className="about-hero-art">
            <div
              className="about-art-orb about-art-orb-one"
              aria-hidden="true"
            />

            <div
              className="about-art-orb about-art-orb-two"
              aria-hidden="true"
            />

            <div className="about-art-card">
              <div className="about-art-top">
                <span className="about-art-symbol" aria-hidden="true">
                  ✦
                </span>
                <span className="about-art-label">OUR PHILOSOPHY</span>
              </div>

              <h2>
                People make
                <br />
                the difference.
              </h2>

              <p className="about-art-highlight">
                They're what make it work.
              </p>

              <div className="about-art-divider" />

              <div className="about-art-points">
                <div>
                  <span aria-hidden="true">✓</span>
                  <span>People-first thinking</span>
                </div>
                <div>
                  <span aria-hidden="true">✓</span>
                  <span>Simpler everyday work</span>
                </div>
                <div>
                  <span aria-hidden="true">✓</span>
                  <span>Better organized teams</span>
                </div>
              </div>

              <div className="about-art-footer">
                <span
                  className="about-art-footer-dot"
                  aria-hidden="true"
                />
                <span>PEOPLE ARE OUR PRIORITY</span>
              </div>
            </div>

            <div className="about-floating-badge">
              <span
                className="about-floating-badge-icon"
                aria-hidden="true"
              >
                ♡
              </span>
              <span>
                <strong>People first</strong>
                <small>Always at the center</small>
              </span>
            </div>
          </div>
        </section>

        {/* OUR STORY */}
        <section className="about-story about-section">
          <div className="about-story-heading">
            <span className="about-section-label">OUR STORY</span>
            <h2>
              Making HR feel
              <br />
              <span>less complicated.</span>
            </h2>
          </div>

          <div className="about-story-content">
            <p>
              Human resources is about much more than forms, records,
              and routine administration. It is about supporting employees,
              helping people work together, and creating an environment
              where teams can grow.
            </p>

            <p>
              PeopleDesk aims to bring essential workplace activities
              together in an organized experience, helping teams coordinate
              information and everyday tasks more easily.
            </p>

            <p>
              We believe that when everyday processes become easier to
              manage, people have more time to focus on meaningful work
              and building better workplaces.
            </p>
          </div>
        </section>

        {/* MISSION AND VISION */}
        <section className="about-purpose about-section">
          <div className="about-centered-heading">
            <span className="about-section-label">WHAT GUIDES US</span>
            <h2>
              A clear purpose.
              <br />
              <span>A people-first mindset.</span>
            </h2>
            <p>
              Everything we build starts with making work simpler for people.
            </p>
          </div>

          <div className="about-purpose-grid">
            <article className="about-purpose-card mission-card">
              <div className="about-purpose-icon" aria-hidden="true">
                ◎
              </div>

              <span className="about-card-label">OUR MISSION</span>
              <h3>Make everyday work easier.</h3>

              <p>
                Our mission is to simplify workplace processes with an
                organized, approachable experience that helps people
                manage their responsibilities more efficiently.
              </p>

              <span className="about-card-arrow" aria-hidden="true">
                ↗
              </span>
            </article>

            <article className="about-purpose-card vision-card">
              <div className="about-purpose-icon" aria-hidden="true">
                ✧
              </div>

              <span className="about-card-label">OUR VISION</span>
              <h3>Build better work experiences.</h3>

              <p>
                We envision workplaces where processes feel less
                complicated, information is easier to manage, and
                people have more room to do meaningful work.
              </p>

              <span className="about-card-arrow" aria-hidden="true">
                ↗
              </span>
            </article>
          </div>
        </section>

        {/* OUR VALUES */}
        <section className="about-values about-section">
          <div className="about-values-heading">
            <div>
              <span className="about-section-label">WHAT WE BELIEVE</span>
              <h2>
                The values behind
                <br />
                <span>PeopleDesk.</span>
              </h2>
            </div>

            <p>
              Simple principles guide how we think, how we build,
              and how we help teams work better.
            </p>
          </div>

          <div className="about-values-grid">
            {values.map((value) => (
              <article className="about-value-item" key={value.number}>
                <div className="about-value-top">
                  <span className="about-value-icon" aria-hidden="true">
                    {value.icon}
                  </span>
                  <span className="about-value-number">{value.number}</span>
                </div>

                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ABOUT PEOPLEDESK */}
        <section className="about-services about-section">
          <div className="about-centered-heading">
            <span className="about-section-label">ABOUT PEOPLEDESK</span>
            <h2>
              More than processes.
              <br />
              <span>A better way to work.</span>
            </h2>
            <p>
              We focus on creating a workplace experience that values
              people, encourages teamwork, and makes everyday work clearer.
            </p>
          </div>

          <div className="about-services-grid">
            <article className="about-service-card">
              <div
                className="about-service-icon lavender"
                aria-hidden="true"
              >
                ♡
              </div>
              <h3>Who We Are</h3>
              <p>
                We are focused on making workplace experiences more
                organized, approachable, and people-centered.
              </p>
            </article>

            <article className="about-service-card">
              <div className="about-service-icon mint" aria-hidden="true">
                ◎
              </div>
              <h3>Our Mission</h3>
              <p>
                We want to make everyday work easier so teams can spend
                more time collaborating and achieving their goals.
              </p>
            </article>

            <article className="about-service-card">
              <div className="about-service-icon peach" aria-hidden="true">
                ✦
              </div>
              <h3>Our Values</h3>
              <p>
                People-first thinking, simplicity, collaboration,
                and continuous growth guide our approach.
              </p>
            </article>
          </div>
        </section>

        {/* CONTACT CTA */}
        <section className="about-cta">
          <div className="about-cta-decoration" aria-hidden="true">
            ✦
          </div>

          <div className="about-cta-content">
            <span className="about-section-label">LET'S CONNECT</span>
            <h2>Let's make work better, together.</h2>
            <p>
              Have a question about PeopleDesk? Our team would love
              to hear from you.
            </p>
          </div>

          <Link to="/contact" className="about-cta-button">
            Contact Our Team
            <span aria-hidden="true">→</span>
          </Link>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="about-footer">
        <div className="about-footer-main">
          <div className="about-footer-brand">
            <Link
              to="/"
              className="about-logo about-footer-logo"
              aria-label="PeopleDesk home"
            >
              <span className="about-logo-icon" aria-hidden="true">
                P
              </span>
              <span>
                People<span className="about-logo-accent">Desk</span>
              </span>
            </Link>

            <p>
              Making workforce management simpler, clearer, and more
              people-focused.
            </p>
          </div>

          <nav className="about-footer-nav" aria-label="Footer navigation">
            <NavLink to="/" end>
              Home
            </NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/careers">Careers</NavLink>
            <NavLink to="/contact">Contact</NavLink>
          </nav>
        </div>

        <div className="about-footer-bottom">
          <span>
            © {new Date().getFullYear()} PeopleDesk. All rights reserved.
          </span>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>

      {/* CENTERED LOGOUT CONFIRMATION */}
      {logoutDialogOpen && (
        <div
          className="about-logout-overlay"
          onClick={() => {
            if (!loggingOut) setLogoutDialogOpen(false);
          }}
        >
          <div
            className="about-logout-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="about-logout-title"
            aria-describedby="about-logout-description"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="about-logout-title">Confirm Logout</h2>

            <p id="about-logout-description">
              Are you sure you want to log out of PeopleDesk?
            </p>

            <div className="about-logout-actions">
              <button
                type="button"
                className="about-logout-cancel"
                disabled={loggingOut}
                onClick={() => setLogoutDialogOpen(false)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="about-logout-confirm"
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