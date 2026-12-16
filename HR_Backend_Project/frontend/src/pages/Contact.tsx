
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useAuth } from "../state/AuthContext";
import "./Contact.css";

export default function Contact() {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [submitted, setSubmitted] = useState(false);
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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  // Close the account dropdown when clicking outside or pressing Escape.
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
      if (event.key === "Escape") {
        setAccountMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [accountMenuOpen]);

  // Close the logout dialog when Escape is pressed.
  useEffect(() => {
    if (!logoutDialogOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !loggingOut) {
        setLogoutDialogOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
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
    // Remember the page the user logged out from.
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


  // Display Login when logged out and the username when logged in.
  function renderAccountButton() {
    if (!user) {
      return (
        <Link
          to="/login"
          state={{ from: loginLocation }}
          className="contact-login-button"
        >
          Login <span aria-hidden="true">↗</span>
        </Link>
      );
    }

    return (
      <div className="contact-account-menu" ref={accountMenuRef}>
        <button
          type="button"
          className="contact-login-button contact-account-button"
          aria-haspopup="menu"
          aria-expanded={accountMenuOpen}
          onClick={() => setAccountMenuOpen((open) => !open)}
        >
          {username}
        </button>

        {accountMenuOpen && (
          <div className="contact-account-dropdown" role="menu">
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
    <main className="contact-page" id="top">
      {/* HEADER */}
      <header className="contact-header">
        <nav className="contact-navbar" aria-label="Main navigation">
          <Link
            to="/"
            className="contact-logo"
            aria-label="PeopleDesk home"
          >
            <span className="contact-logo-icon" aria-hidden="true">
              P
            </span>
            <span>
              People<span className="contact-logo-accent">Desk</span>
            </span>
          </Link>

          <div className="contact-nav-links">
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

      {/* HERO */}
      <section className="contact-hero">
        <div className="contact-hero-content">
          <span className="contact-eyebrow">
            <span className="contact-eyebrow-dot" aria-hidden="true" />
            LET'S CONNECT
          </span>

          <h1>
            Let's start a
            <br />
            conversation<span>.</span>
          </h1>

          <p>
            Have a question about PeopleDesk or want to explore how we can
            help your team? We'd love to hear from you. Let's make work
            simpler, together.
          </p>

          <div className="contact-hero-actions">
            <a href="#contact-form" className="contact-primary-button">
              Get in Touch <span aria-hidden="true">→</span>
            </a>

            <Link to="/about" className="contact-secondary-button">
              Learn About Us
            </Link>
          </div>

          <div className="contact-hero-note">
            <span className="contact-note-check" aria-hidden="true">
              ✓
            </span>
            Real people. Helpful answers. Better work.
          </div>
        </div>

        {/* DECORATIVE HERO CARD */}
        <div className="contact-hero-art" aria-hidden="true">
          <div className="contact-orb contact-orb-one" />
          <div className="contact-orb contact-orb-two" />

          <div className="contact-hero-card">
            <div className="contact-hero-card-top">
              <div className="contact-hero-card-icon">✦</div>
              <div>
                <span className="contact-card-overline">
                  PEOPLE FIRST
                </span>
                <h2>We're here to help.</h2>
              </div>
            </div>

            <p>
              Great teams start with great conversations. Tell us what you
              need, and let's figure out the next step together.
            </p>

            <div className="contact-card-divider" />

            <div className="contact-card-points">
              <div>
                <span className="contact-point-check">✓</span>
                Friendly, helpful support
              </div>
              <div>
                <span className="contact-point-check">✓</span>
                Solutions built around people
              </div>
              <div>
                <span className="contact-point-check">✓</span>
                A simpler way to work
              </div>
            </div>

            <div className="contact-card-footer">
              <span className="contact-status-dot" />
              HERE WHEN YOU NEED US
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT INTRO */}
      <section className="contact-intro contact-section">
        <div className="contact-intro-heading">
          <span className="contact-section-label">GET IN TOUCH</span>
          <h2>
            How can we <span>help you?</span>
          </h2>
          <p>
            Whether you need product information, support, or want to explore
            working together, choose the best way to reach our team.
          </p>
        </div>

        <div className="contact-methods">
          <article className="contact-method-card">
            <div className="contact-method-icon lavender">✉</div>
            <span className="contact-method-label">EMAIL US</span>
            <h3>Send us a message</h3>
            <p>
              Have a question or an idea? Send us a message and tell us how
              we can help.
            </p>
            <a href="#contact-form" className="contact-method-link">
              Write to us <span aria-hidden="true">→</span>
            </a>
          </article>

          <article className="contact-method-card">
            <div className="contact-method-icon mint">◎</div>
            <span className="contact-method-label">PRODUCT SUPPORT</span>
            <h3>Need some help?</h3>
            <p>
              Have questions about PeopleDesk? Tell us what you're working
              on and what you need help with.
            </p>
            <a href="#contact-form" className="contact-method-link">
              Get assistance <span aria-hidden="true">→</span>
            </a>
          </article>

          <article className="contact-method-card">
            <div className="contact-method-icon peach">↗</div>
            <span className="contact-method-label">WORK WITH US</span>
            <h3>Let's grow together</h3>
            <p>
              Interested in joining our team or exploring a partnership?
              We'd love to hear your ideas.
            </p>
            <Link to="/careers" className="contact-method-link">
              Explore careers <span aria-hidden="true">→</span>
            </Link>
          </article>
        </div>
      </section>

      {/* CONTACT FORM */}
      <section className="contact-form-section" id="contact-form">
        <div className="contact-form-layout">
          <div className="contact-form-info">
            <span className="contact-section-label">
              YOUR MESSAGE MATTERS
            </span>

            <h2>
              Tell us what's
              <br />
              on your <span>mind.</span>
            </h2>

            <p>
              Share a little about what you're looking for. We'll use your
              message to understand how we can best assist you.
            </p>

            <div className="contact-info-list">
              <div className="contact-info-item">
                <span className="contact-info-icon">✉</span>
                <div>
                  <strong>Have a question?</strong>
                  <p>Send us the details using the form.</p>
                </div>
              </div>

              <div className="contact-info-item">
                <span className="contact-info-icon">♡</span>
                <div>
                  <strong>People come first</strong>
                  <p>We believe in clear and helpful communication.</p>
                </div>
              </div>

              <div className="contact-info-item">
                <span className="contact-info-icon">✦</span>
                <div>
                  <strong>Let's find a solution</strong>
                  <p>
                    Tell us what a better work experience looks like for you.
                  </p>
                </div>
              </div>
            </div>

            <div className="contact-info-decoration" aria-hidden="true">
              <span>✳</span>
              <span>BETTER WORK STARTS WITH A CONVERSATION</span>
            </div>
          </div>

          <div className="contact-form-card">
            <div className="contact-form-heading">
              <span className="contact-form-step">LET'S TALK</span>
              <h3>Send us a message</h3>
              <p>Fill in the details below to get started.</p>
            </div>

            {submitted ? (
              <div className="contact-success" role="status">
                <div className="contact-success-icon">✓</div>
                <h3>Thanks for reaching out!</h3>
                <p>
                  Your message has been validated in this demo. Connect this
                  form to your backend or email service to deliver messages
                  to the PeopleDesk team.
                </p>
                <button
                  type="button"
                  className="contact-primary-button"
                  onClick={() => setSubmitted(false)}
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="contact-form">
                <div className="contact-form-row">
                  <div className="contact-field">
                    <label htmlFor="contact-name">Full name</label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      placeholder="Your full name"
                      autoComplete="name"
                      required
                    />
                  </div>

                  <div className="contact-field">
                    <label htmlFor="contact-email">Email address</label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>

                <div className="contact-field">
                  <label htmlFor="contact-company">
                    Company <span>(optional)</span>
                  </label>
                  <input
                    id="contact-company"
                    name="company"
                    type="text"
                    placeholder="Your company name"
                    autoComplete="organization"
                  />
                </div>

                <div className="contact-field">
                  <label htmlFor="contact-subject">
                    What can we help with?
                  </label>
                  <select
                    id="contact-subject"
                    name="subject"
                    defaultValue=""
                    required
                  >
                    <option value="" disabled>
                      Select a topic
                    </option>
                    <option value="product-information">
                      Product information
                    </option>
                    <option value="support">Product support</option>
                    <option value="partnership">
                      Partnership opportunities
                    </option>
                    <option value="careers">Careers and recruitment</option>
                    <option value="other">Something else</option>
                  </select>
                </div>

                <div className="contact-field">
                  <label htmlFor="contact-message">Your message</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    placeholder="Tell us a little about how we can help..."
                    required
                  />
                </div>

                <label className="contact-privacy">
                  <input type="checkbox" name="privacy" required />
                  <span>
                    I agree to have my information used to respond to my
                    inquiry.
                  </span>
                </label>

                <button type="submit" className="contact-submit-button">
                  Send Message <span aria-hidden="true">→</span>
                </button>

                <p className="contact-form-footnote">
                  <span aria-hidden="true">🔒</span>{" "}
                  Your information should be handled securely.
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="contact-cta">
        <div className="contact-cta-decoration" aria-hidden="true">
          ✳
        </div>

        <div className="contact-cta-content">
          <span className="contact-section-label">
            LET'S MAKE WORK BETTER
          </span>
          <h2>
            Better work begins
            <br />
            with <span>a conversation.</span>
          </h2>
          <p>
            Learn more about the people and ideas behind PeopleDesk.
          </p>
        </div>

        <Link to="/about" className="contact-cta-button">
          Discover PeopleDesk <span aria-hidden="true">→</span>
        </Link>
      </section>

      {/* FOOTER */}
      <footer className="contact-footer">
        <div className="contact-footer-main">
          <div className="contact-footer-brand">
            <Link
              to="/"
              className="contact-logo contact-footer-logo"
              aria-label="PeopleDesk home"
            >
              <span className="contact-logo-icon" aria-hidden="true">
                P
              </span>
              <span>
                People<span className="contact-logo-accent">Desk</span>
              </span>
            </Link>

            <p>
              Making workforce management simpler, clearer, and more human.
            </p>
          </div>

          <nav
            className="contact-footer-nav"
            aria-label="Footer navigation"
          >
            <NavLink to="/" end>
              Home
            </NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/careers">Careers</NavLink>
            <NavLink to="/contact">Contact</NavLink>
            {!user && <NavLink to="/login">Login</NavLink>}
          </nav>
        </div>

        <div className="contact-footer-bottom">
          <span>
            © {new Date().getFullYear()} PeopleDesk. All rights reserved.
          </span>
          <a href="#top">Made for people. Built for better work. ♡</a>
        </div>
      </footer>

      {/* LOGOUT CONFIRMATION */}
      {logoutDialogOpen && (
        <div
          className="contact-logout-overlay"
          onClick={() => {
            if (!loggingOut) setLogoutDialogOpen(false);
          }}
        >
          <div
            className="contact-logout-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-logout-title"
            aria-describedby="contact-logout-description"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="contact-logout-title">Confirm Logout</h2>

            <p id="contact-logout-description">
              Are you sure you want to log out of PeopleDesk?
            </p>

            <div className="contact-logout-actions">
              <button
                type="button"
                className="contact-logout-cancel"
                disabled={loggingOut}
                onClick={() => setLogoutDialogOpen(false)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="contact-logout-confirm"
                disabled={loggingOut}
                onClick={confirmLogout}
              >
                {loggingOut ? "Logging out..." : "Yes, Logout"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
