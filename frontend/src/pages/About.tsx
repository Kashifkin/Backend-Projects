
import { Link } from 'react-router-dom'
import PublicAccountMenu from '../components/PublicAccountMenu'
import './PublicPages.css'

const values = [
  {
    icon: '👥',
    title: 'People first',
    description:
      'We believe people are the foundation of every successful organization.',
  },
  {
    icon: '🤝',
    title: 'Work together',
    description:
      'We encourage teamwork, open communication, and mutual respect.',
  },
  {
    icon: '📈',
    title: 'Keep growing',
    description:
      'We value learning, professional development, and continuous improvement.',
  },
  {
    icon: '🔎',
    title: 'Stay transparent',
    description:
      'We aim to make workplace processes clear, consistent, and accessible.',
  },
]

export default function About() {
  return (
    <main className="pd-public-page">
      <header className="pd-public-header">
        <Link className="pd-public-brand" to="/">
          <span className="pd-public-logo">P</span>
          <span>PeopleDesk</span>
        </Link>

        <nav className="pd-public-nav" aria-label="Main navigation">
          <Link to="/">Home</Link>
          <Link className="active" to="/about">
            About us
          </Link>
          <Link to="/careers">Careers</Link>
          <Link to="/contact">Contact</Link>
        </nav>

        <PublicAccountMenu className="pd-public-login" />
      </header>

      <section className="pd-about-hero">
        <div className="pd-about-copy">
          <p className="pd-public-eyebrow">ABOUT PEOPLEDESK</p>
          <h1>
            Better workplaces start with <span>people.</span>
          </h1>
          <p>
            PeopleDesk brings essential people operations together in one
            place, helping organizations manage their teams and create
            better workplace experiences.
          </p>

          <div className="pd-public-actions">
            <Link className="pd-public-button" to="/careers">
              Explore careers <span>→</span>
            </Link>
            <Link className="pd-public-secondary" to="/contact">
              Talk to us
            </Link>
          </div>
        </div>

        <div className="pd-about-visual" aria-label="PeopleDesk values">
          <div className="pd-about-orb pd-about-orb-one" />
          <div className="pd-about-orb pd-about-orb-two" />
          <div className="pd-about-visual-card">
            <span className="pd-about-emoji">🌱</span>
            <h2>People grow here.</h2>
            <p>Stronger teams. Better experiences. Shared success.</p>
            <div className="pd-about-pills">
              <span>People</span>
              <span>Purpose</span>
              <span>Progress</span>
            </div>
          </div>
        </div>
      </section>

      <section className="pd-about-mission">
        <div>
          <p className="pd-public-eyebrow">OUR MISSION</p>
          <h2>Make people operations simpler and more human.</h2>
        </div>
        <p>
          From recruitment and employee information to attendance,
          leave, and payroll, PeopleDesk is designed to bring everyday
          HR activities into a more organized experience. Our goal is to
          help teams spend less time navigating processes and more time
          focusing on people.
        </p>
      </section>

      <section className="pd-about-values">
        <div className="pd-public-section-heading">
          <p className="pd-public-eyebrow">WHAT GUIDES US</p>
          <h2>Our values shape how we work.</h2>
          <p>
            The principles behind a more supportive and effective workplace.
          </p>
        </div>

        <div className="pd-about-value-grid">
          {values.map(value => (
            <article
              className="pd-about-value-card"
              key={value.title}
            >
              <span className="pd-about-value-icon">{value.icon}</span>
              <h3>{value.title}</h3>
              <p>{value.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="pd-about-features">
        <div>
          <p className="pd-public-eyebrow">ONE CONNECTED WORKPLACE</p>
          <h2>Essential HR tools, working together.</h2>
        </div>

        <div className="pd-about-feature-list">
          <div>
            <span>01</span>
            <p>
              <strong>Recruitment</strong> — discover and manage candidates.
            </p>
          </div>
          <div>
            <span>02</span>
            <p>
              <strong>Attendance</strong> — keep track of work hours.
            </p>
          </div>
          <div>
            <span>03</span>
            <p>
              <strong>Leave management</strong> — organize requests and approvals.
            </p>
          </div>
          <div>
            <span>04</span>
            <p>
              <strong>Payroll</strong> — support organized compensation workflows.
            </p>
          </div>
        </div>
      </section>

      <section className="pd-public-cta">
        <p className="pd-public-eyebrow">LET'S CONNECT</p>
        <h2>Want to learn more about PeopleDesk?</h2>
        <p>Explore opportunities or get in touch with our team.</p>

        <div className="pd-public-actions">
          <Link className="pd-public-button" to="/contact">
            Contact us →
          </Link>
          <Link className="pd-public-secondary" to="/careers">
            Explore careers
          </Link>
        </div>
      </section>

      <footer className="pd-public-footer">
        <Link className="pd-public-brand" to="/">
          <span className="pd-public-logo">P</span>
          <span>PeopleDesk</span>
        </Link>

        <span>
          © {new Date().getFullYear()} PeopleDesk. All rights reserved.
        </span>

        <Link to="/contact">Contact us</Link>
      </footer>
    </main>
  )
}
