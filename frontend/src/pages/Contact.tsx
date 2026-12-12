
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { api, errorMessage } from '../api'
import PublicAccountMenu from '../components/PublicAccountMenu'
import './PublicPages.css'

type ContactForm = {
  name: string
  email: string
  subject: string
  message: string
}

const initialForm: ContactForm = {
  name: '',
  email: '',
  subject: '',
  message: '',
}

export default function Contact() {
  const [form, setForm] = useState<ContactForm>(initialForm)
  const [sending, setSending] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  function updateField(field: keyof ContactForm, value: string) {
    setForm(current => ({ ...current, [field]: value }))
    setSuccess('')
    setError('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSending(true)
    setSuccess('')
    setError('')

    try {
      await api.post('/contact/', form)
      setSuccess(
        'Thank you for contacting PeopleDesk. Your message has been received.',
      )
      setForm(initialForm)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSending(false)
    }
  }

  return (
    <main className="pd-public-page">
      <header className="pd-public-header">
        <Link className="pd-public-brand" to="/" aria-label="PeopleDesk home">
          <span className="pd-public-logo">P</span>
          <span>PeopleDesk</span>
        </Link>

        <nav className="pd-public-nav" aria-label="Main navigation">
          <Link to="/">Home</Link>
          <Link to="/about">About us</Link>
          <Link to="/careers">Careers</Link>
          <Link className="active" to="/contact">
            Contact
          </Link>
        </nav>

        <PublicAccountMenu className="pd-public-login" />
      </header>

      <section className="pd-contact-hero">
        <p className="pd-public-eyebrow">GET IN TOUCH</p>
        <h1>
          Let's start a <span>conversation.</span>
        </h1>
        <p>
          Have a question about PeopleDesk or our career opportunities?
          Send us a message and our team will get back to you.
        </p>
      </section>

      <section className="pd-contact-layout">
        <aside className="pd-contact-info">
          <p className="pd-public-eyebrow">CONTACT PEOPLEDESK</p>
          <h2>We'd love to hear from you.</h2>
          <p>
            Use the form to send your question or feedback. Please include
            enough detail to help us understand how we can assist you.
          </p>

          <div className="pd-contact-info-item">
            <span className="pd-contact-info-icon">✉</span>
            <div>
              <strong>Email</strong>
              <span>Send us a message using the form.</span>
            </div>
          </div>

          <div className="pd-contact-info-item">
            <span className="pd-contact-info-icon">💬</span>
            <div>
              <strong>Questions and feedback</strong>
              <span>We welcome your questions and suggestions.</span>
            </div>
          </div>

          <div className="pd-contact-info-item">
            <span className="pd-contact-info-icon">🤝</span>
            <div>
              <strong>Careers</strong>
              <span>
                Interested in joining us? Visit our{' '}
                <Link to="/careers">Careers page</Link>.
              </span>
            </div>
          </div>
        </aside>

        <form className="pd-contact-form" onSubmit={handleSubmit}>
          <h2>Send us a message</h2>
          <p>Complete the fields below and submit your message.</p>

          {success && (
            <div className="pd-form-alert pd-form-success" role="status">
              {success}
            </div>
          )}

          {error && (
            <div className="pd-form-alert pd-form-error" role="alert">
              {error}
            </div>
          )}

          <div className="pd-form-field">
            <label htmlFor="contact-name">Full name</label>
            <input
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              value={form.name}
              onChange={event => updateField('name', event.target.value)}
              placeholder="Your full name"
              maxLength={100}
              required
            />
          </div>

          <div className="pd-form-field">
            <label htmlFor="contact-email">Email address</label>
            <input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={event => updateField('email', event.target.value)}
              placeholder="you@example.com"
              maxLength={254}
              required
            />
          </div>

          <div className="pd-form-field">
            <label htmlFor="contact-subject">Subject</label>
            <input
              id="contact-subject"
              name="subject"
              type="text"
              value={form.subject}
              onChange={event => updateField('subject', event.target.value)}
              placeholder="How can we help?"
              maxLength={150}
              required
            />
          </div>

          <div className="pd-form-field">
            <label htmlFor="contact-message">Message</label>
            <textarea
              id="contact-message"
              name="message"
              value={form.message}
              onChange={event => updateField('message', event.target.value)}
              placeholder="Write your message here..."
              rows={6}
              maxLength={5000}
              required
            />
            <span className="pd-character-count">
              {form.message.length}/5000 characters
            </span>
          </div>

          <button
            className="pd-public-button pd-contact-submit"
            type="submit"
            disabled={sending}
          >
            {sending ? 'Sending message...' : 'Send message →'}
          </button>

          <p className="pd-contact-privacy">
            Your message will be stored so the PeopleDesk team can review it.
          </p>
        </form>
      </section>

      <footer className="pd-public-footer">
        <Link className="pd-public-brand" to="/">
          <span className="pd-public-logo">P</span>
          <span>PeopleDesk</span>
        </Link>

        <span>
          © {new Date().getFullYear()} PeopleDesk. All rights reserved.
        </span>

        <Link to="/about">About us</Link>
      </footer>
    </main>
  )
}
