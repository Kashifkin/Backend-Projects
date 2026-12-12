import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import PublicAccountMenu from '../components/PublicAccountMenu'
import './Home.css'
type IconName =
  | 'people'
  | 'building'
  | 'briefcase'
  | 'trophy'
  | 'calendar'
  | 'leave'
  | 'payroll'
  | 'arrow'
  | 'user'
  | 'mail'

function Icon({
  name,
  className = '',
}: {
  name: IconName
  className?: string
}) {
  const common = {
    className: `pd-icon ${className}`,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  }

  const shapes: Record<IconName, ReactNode> = {
    people: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    building: (
      <>
        <rect x="4" y="3" width="16" height="18" rx="1" />
        <path d="M9 21v-4h6v4M8 7h1m6 0h1M8 11h1m6 0h1M8 15h1m6 0h1" />
      </>
    ),
    briefcase: (
      <>
        <rect x="3" y="7" width="18" height="14" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" />
      </>
    ),
    trophy: (
      <>
        <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z" />
        <path d="M7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18M8 14h2m4 0h2m-8 3h2" />
      </>
    ),
    leave: (
      <>
        <path d="M12 3v18M3 12h18" />
        <path d="m7 7 10 10M17 7 7 17" />
      </>
    ),
    payroll: (
      <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    ),
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
  }

  return <svg {...common}>{shapes[name]}</svg>
}

const services: { icon: IconName; title: string; description: string }[] = [
  { icon: 'people', title: 'Recruitment', description: 'Find the right talent' },
  { icon: 'calendar', title: 'Attendance', description: 'Track work hours' },
  { icon: 'leave', title: 'Leave management', description: 'Plan time away' },
  { icon: 'payroll', title: 'Payroll', description: 'Manage compensation' },
]

const highlights: { icon: IconName; title: string; text: string }[] = [
  { icon: 'people', title: 'People first', text: 'A supportive team culture' },
  { icon: 'building', title: 'One team', text: 'Working across departments' },
  { icon: 'briefcase', title: 'Room to grow', text: 'Opportunities to develop' },
  { icon: 'trophy', title: 'Shared success', text: 'Progress made together' },
]

export default function Home() {
  return (
    <main className="pd-home">
      {/* The shared-header classes were removed on purpose: they were
          overriding this header and pushing the Login button over the photo. */}
      <header className="pd-header">
        <Link className="pd-brand" to="/" aria-label="PeopleDesk home">
          <span className="pd-brand-mark">P</span>
          <span>PeopleDesk</span>
        </Link>

        <nav className="pd-nav" aria-label="Main navigation">
          <Link className="active" to="/" aria-current="page">Home</Link>
          <Link to="/about">About us</Link>
          <Link to="/careers">Careers</Link>
          <Link to="/contact">Contact</Link>
        </nav>

        <div className="pd-account">
          <PublicAccountMenu className="pd-login" showUserIcon />
        </div>
      </header>

      <section className="pd-hero">
        <div className="pd-hero-copy">
          <h1>
            People are our <span>greatest asset.</span>
          </h1>
          <p className="pd-hero-description">
            A better workplace starts with people. Discover our organization,
            explore career opportunities, and see how we grow together.
          </p>

          <div className="pd-hero-actions">
            <Link className="pd-button pd-button-primary" to="/careers">
              Explore careers <Icon name="arrow" />
            </Link>
            <Link className="pd-button pd-button-outline" to="/about">
              Learn more
            </Link>
          </div>
        </div>

        <div
          className="pd-hero-image"
          role="img"
          aria-label="Colleagues collaborating around a laptop"
        >
          <div className="pd-image-note">
            <span className="pd-note-icon">
              <Icon name="people" />
            </span>
            <span>
              <strong>Better together</strong>
              <small>Building a workplace where people thrive.</small>
            </span>
          </div>
        </div>
      </section>

      <section className="pd-stats" aria-label="PeopleDesk at a glance">
        {highlights.map(item => (
          <div className="pd-stat" key={item.title}>
            <Icon name={item.icon} />
            <div>
              <strong>{item.title}</strong>
              <span>{item.text}</span>
            </div>
          </div>
        ))}
      </section>

      <section className="pd-services-section">
        <div className="pd-services-intro">
          <div className="pd-section-copy">
            <p className="pd-eyebrow">What we do</p>
            <h2>
              Build a better workplace <span>together.</span>
            </h2>
            <p>
              PeopleDesk brings essential people operations into one place,
              helping teams stay organized and focused on what matters most.
            </p>
          </div>
          <Link className="pd-text-link" to="/about">
            Discover PeopleDesk <Icon name="arrow" />
          </Link>
        </div>

        <div className="pd-services-grid">
          {services.map(service => (
            <article className="pd-service-card" key={service.title}>
              <span className="pd-service-icon">
                <Icon name={service.icon} />
              </span>
              <div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </div>
              <span className="pd-card-arrow">
                <Icon name="arrow" />
              </span>
            </article>
          ))}
        </div>
      </section>

      <section className="pd-careers-banner">
        <div className="pd-careers-content">
          <p className="pd-eyebrow">Your next chapter</p>
          <h2>
            Bring your talent.
            <br />
            <span>Make an impact.</span>
          </h2>
          <p>
            Looking for a place to learn, contribute, and do meaningful work?
            Explore opportunities to join our team.
          </p>
          <Link className="pd-button pd-button-light" to="/careers">
            View open positions <Icon name="arrow" />
          </Link>
        </div>

        <div className="pd-careers-art" aria-hidden="true">
          <div className="pd-orbit pd-orbit-one" />
          <div className="pd-orbit pd-orbit-two" />
          <div className="pd-art-card">
            <Icon name="briefcase" />
            <span>Make work matter.</span>
            <small>Find your place at PeopleDesk</small>
          </div>
          <span className="pd-spark pd-spark-one">✦</span>
          <span className="pd-spark pd-spark-two">✳</span>
        </div>
      </section>

      <footer className="pd-footer">
        <Link className="pd-brand pd-brand-footer" to="/" aria-label="PeopleDesk home">
          <span className="pd-brand-mark">P</span>
          <span>PeopleDesk</span>
        </Link>

        <div className="pd-footer-contact">
          <span className="pd-footer-mail">
            <Icon name="mail" />
          </span>
          <div>
            <strong>Have a question?</strong>
            <span>We&apos;d love to hear from you.</span>
          </div>
        </div>

        <Link className="pd-button pd-button-footer" to="/contact">
          Contact us <Icon name="arrow" />
        </Link>

        <div className="pd-footer-bottom">
          <span>© {new Date().getFullYear()} PeopleDesk. All rights reserved.</span>
        </div>
      </footer>
    </main>
  )
}