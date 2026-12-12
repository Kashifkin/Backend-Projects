
import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  BriefcaseBusiness,
  MapPin,
  CalendarDays,
  Upload,
  Send,
  ArrowLeft,
  Clock3,
  Users,
  ChevronRight,
  ChevronDown,
  RotateCcw,
  LogOut,
} from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../state/AuthContext'
import './PublicPages.css'
import './Careers.css'

interface Job {
  id: number
  title: string
  department: string
  description: string
  requirements: string
  employment_type: string
  salary_min: string | number | null
  salary_max: string | number | null
  vacancies: number
  closing_date: string | null
}

function getErrorMessage(error: unknown): string {
  const err = error as {
    response?: {
      status?: number
      data?: Record<string, unknown> | string
    }
    message?: string
  }

  const data = err.response?.data

  if (typeof data === 'string' && data.trim()) {
    return data
  }

  if (data && typeof data === 'object') {
    for (const value of Object.values(data)) {
      if (typeof value === 'string' && value.trim()) {
        return value
      }

      if (
        Array.isArray(value) &&
        typeof value[0] === 'string' &&
        value[0].trim()
      ) {
        return value[0]
      }
    }
  }

  if (err.response?.status === 401) {
    return 'Your session has expired. Please sign in again to continue.'
  }

  if (err.response?.status === 403) {
    return 'You are not authorized to perform this action.'
  }

  return err.message || 'Something went wrong. Please try again.'
}

function formatSalary(job: Job): string {
  const min = job.salary_min
  const max = job.salary_max

  if (min != null && max != null) {
    return `${Number(min).toLocaleString()} – ${Number(max).toLocaleString()}`
  }

  if (min != null) {
    return `From ${Number(min).toLocaleString()}`
  }

  if (max != null) {
    return `Up to ${Number(max).toLocaleString()}`
  }

  return 'Salary not specified'
}

function formatEmploymentType(value: string): string {
  return value
    .replaceAll('_', ' ')
    .toLowerCase()
    .replace(/\b\w/g, char => char.toUpperCase())
}

function formatDate(value: string | null): string {
  if (!value) return 'Not specified'

  const date = new Date(`${value}T00:00:00`)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export default function CareersPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { user, loading: authLoading, signOut } = useAuth()

  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const [applying, setApplying] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [showLoginPrompt, setShowLoginPrompt] = useState(false)
  const [showLogoutPrompt, setShowLogoutPrompt] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [usernameMenuOpen, setUsernameMenuOpen] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const usernameMenuRef = useRef<HTMLDivElement>(null)

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [coverLetter, setCoverLetter] = useState('')
  const [resume, setResume] = useState<File | null>(null)

  const requestedJobId = searchParams.get('job')
  const shouldApplyAfterLogin = searchParams.get('apply') === '1'

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        usernameMenuRef.current &&
        !usernameMenuRef.current.contains(event.target as Node)
      ) {
        setUsernameMenuOpen(false)
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setUsernameMenuOpen(false)
        setShowLogoutPrompt(false)
        setShowLoginPrompt(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  async function loadJobs() {
    setLoading(true)
    setLoadError('')

    try {
      const response = await api.get<Job[]>('recruitment/public/jobs/')
      const results = Array.isArray(response.data) ? response.data : []

      setJobs(results)

      setSelectedJob(current => {
        if (current && results.some(job => job.id === current.id)) {
          return results.find(job => job.id === current.id) || null
        }

        if (requestedJobId) {
          const requestedJob = results.find(
            job => String(job.id) === requestedJobId,
          )

          if (requestedJob) return requestedJob
        }

        return results[0] || null
      })
    } catch (err) {
      setLoadError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadJobs()
    // Load the public vacancies when the page mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!requestedJobId || jobs.length === 0) return

    const requestedJob = jobs.find(
      job => String(job.id) === requestedJobId,
    )

    if (requestedJob) {
      setSelectedJob(requestedJob)
    }
  }, [requestedJobId, jobs])

  useEffect(() => {
    if (
      authLoading ||
      !user ||
      !shouldApplyAfterLogin ||
      !requestedJobId ||
      jobs.length === 0
    ) {
      return
    }

    const requestedJob = jobs.find(
      job => String(job.id) === requestedJobId,
    )

    if (requestedJob) {
      setSelectedJob(requestedJob)
      setApplying(true)
      setShowLoginPrompt(false)

      const nextParams = new URLSearchParams(searchParams)
      nextParams.delete('apply')
      setSearchParams(nextParams, { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    authLoading,
    user,
    shouldApplyAfterLogin,
    requestedJobId,
    jobs,
  ])

  function selectJob(job: Job) {
    setSelectedJob(job)
    setApplying(false)
    setShowLoginPrompt(false)
    setError('')
    setSuccess('')

    setSearchParams({ job: String(job.id) }, { replace: true })
  }

  function openApplication() {
    if (!selectedJob || authLoading || submitting) return

    if (!user) {
      setShowLoginPrompt(true)
      return
    }

    setShowLoginPrompt(false)
    setApplying(true)
    setError('')
    setSuccess('')
  }

  function resetForm() {
    setFullName('')
    setEmail('')
    setPhone('')
    setCoverLetter('')
    setResume(null)
  }

  function openLogin() {
    const returnPath = selectedJob
      ? `/careers?job=${selectedJob.id}&apply=1`
      : '/careers'

    setShowLoginPrompt(false)

    navigate('/login', {
      state: {
        from: returnPath,
        message: 'Please sign in before submitting your job application.',
      },
    })
  }

  function openRegister() {
    const returnPath = selectedJob
      ? `/careers?job=${selectedJob.id}&apply=1`
      : '/careers'

    setShowLoginPrompt(false)

    navigate('/register', {
      state: {
        from: returnPath,
        message: 'Create an account to continue with your job application.',
      },
    })
  }

  function requestLogout() {
    setUsernameMenuOpen(false)
    setShowLogoutPrompt(true)
  }

  async function confirmLogout() {
    if (loggingOut) return

    setLoggingOut(true)

    try {
      await signOut()
    } catch (err) {
      console.error('Could not complete logout:', err)
    } finally {
      setLoggingOut(false)
      setShowLogoutPrompt(false)
      setUsernameMenuOpen(false)
      setApplying(false)
      setShowLoginPrompt(false)

      navigate('/login', { replace: true })
    }
  }

  async function submitApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!selectedJob || submitting) return

    if (authLoading) {
      setError('Please wait while we verify your login status.')
      return
    }

    if (!user) {
      setApplying(false)
      setShowLoginPrompt(true)
      return
    }

    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setError('Please complete your name, email address, and phone number.')
      return
    }

    if (resume) {
      const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ]

      const validExtension = /\.(pdf|doc|docx)$/i.test(resume.name)
      const validMimeType =
        !resume.type || allowedTypes.includes(resume.type)

      if (!validExtension || !validMimeType) {
        setError('Please upload your resume as a PDF, DOC, or DOCX file.')
        return
      }

      if (resume.size > 5 * 1024 * 1024) {
        setError('Your resume must be 5 MB or smaller.')
        return
      }
    }

    setSubmitting(true)
    setError('')
    setSuccess('')

    const formData = new FormData()

    formData.append('job', String(selectedJob.id))
    formData.append('full_name', fullName.trim())
    formData.append('email', email.trim())
    formData.append('phone', phone.trim())
    formData.append('cover_letter', coverLetter.trim())

    if (resume) {
      formData.append('resume', resume)
    }

    try {
      const response = await api.post(
        'recruitment/public/apply/',
        formData,
      )

      setSuccess(
        response.data?.message ||
          'Your application has been submitted successfully.',
      )

      resetForm()
      setApplying(false)
      setShowLoginPrompt(false)

      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      const requestError = err as {
        response?: {
          status?: number
        }
      }

      if (requestError.response?.status === 401) {
        setApplying(false)
        setShowLoginPrompt(true)
        setError(
          'Your login session has expired. Please sign in again before applying.',
        )
      } else if (requestError.response?.status === 403) {
        setError(
          'Your account is not authorized to submit this application. Please contact the administrator if you believe this is an error.',
        )
      } else {
        setError(getErrorMessage(err))
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="careers-page">
      {showLoginPrompt && (
        <div
          className="careers-modal-backdrop"
          onClick={() => setShowLoginPrompt(false)}
        >
          <section
            className="careers-auth-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="careers-auth-title"
            onClick={event => event.stopPropagation()}
          >
            <button
              type="button"
              className="careers-modal-close"
              onClick={() => setShowLoginPrompt(false)}
              aria-label="Close login prompt"
            >
              ×
            </button>

            <span className="careers-modal-icon">
              <BriefcaseBusiness size={26} />
            </span>

            <h2 id="careers-auth-title">Sign in to apply</h2>

            <p>
              Please log in or create an account before applying for{' '}
              {selectedJob?.title
                ? `"${selectedJob.title}"`
                : 'this job'}
              .
            </p>

            <div className="careers-modal-actions">
              <button
                type="button"
                className="careers-primary-button"
                onClick={openLogin}
              >
                Login
              </button>

              <button
                type="button"
                className="careers-modal-register"
                onClick={openRegister}
              >
                Create an account
              </button>

              <button
                type="button"
                className="careers-modal-cancel"
                onClick={() => setShowLoginPrompt(false)}
              >
                Maybe later
              </button>
            </div>
          </section>
        </div>
      )}

      {showLogoutPrompt && (
        <div
          className="careers-modal-backdrop"
          onClick={() => {
            if (!loggingOut) setShowLogoutPrompt(false)
          }}
        >
          <section
            className="careers-auth-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="careers-logout-title"
            aria-describedby="careers-logout-description"
            onClick={event => event.stopPropagation()}
          >
            <button
              type="button"
              className="careers-modal-close"
              onClick={() => setShowLogoutPrompt(false)}
              aria-label="Close logout confirmation"
              disabled={loggingOut}
            >
              ×
            </button>

            <span className="careers-modal-icon">
              <LogOut size={26} />
            </span>

            <h2 id="careers-logout-title">Log out?</h2>

            <p id="careers-logout-description">
              Are you sure you want to sign out of PeopleDesk?
            </p>

            <div className="careers-modal-actions">
              <button
                type="button"
                className="careers-modal-cancel"
                onClick={() => setShowLogoutPrompt(false)}
                disabled={loggingOut}
              >
                Cancel
              </button>

              <button
                type="button"
                className="careers-primary-button"
                onClick={() => void confirmLogout()}
                disabled={loggingOut}
              >
                <LogOut size={16} />
                {loggingOut ? 'Logging out...' : 'Yes, Log Out'}
              </button>
            </div>
          </section>
        </div>
      )}

      <header className="careers-header careers-header-layout">
        <Link className="careers-brand" to="/" aria-label="PeopleDesk home">
          <span className="careers-brand-icon">
            <BriefcaseBusiness size={23} />
          </span>

          <span className="careers-brand-copy">
            <strong>PeopleDesk</strong>
            <small>Careers</small>
          </span>
        </Link>

        <nav className="careers-header-nav" aria-label="Main navigation">
          <Link className="careers-header-link" to="/">
            Home
          </Link>

          <Link className="careers-header-link" to="/about">
            About us
          </Link>

          <Link
            className="careers-header-link"
            to="/careers"
            aria-current="page"
          >
            Careers
          </Link>

          <Link className="careers-header-link" to="/contact">
            Contact
          </Link>
        </nav>

        <div className="careers-header-account" ref={usernameMenuRef}>
          {authLoading ? null : !user ? (
            <Link
              to="/login"
              state={{
                from: selectedJob ? `/careers?job=${selectedJob.id}` : '/careers',
              }}
              className="pd-public-login"
            >
              Login
            </Link>
          ) : (
            <>
              <button
                type="button"
                className="pd-public-login careers-account-trigger"
                aria-haspopup="menu"
                aria-expanded={usernameMenuOpen}
                onClick={() => setUsernameMenuOpen(open => !open)}
              >
                <span>{user.username || 'My Account'}</span>
                <ChevronDown
                  size={15}
                  style={{
                    transition: 'transform 0.2s ease',
                    transform: usernameMenuOpen ? 'rotate(180deg)' : 'none',
                  }}
                />
              </button>

              {usernameMenuOpen && (
                <div className="careers-account-menu" role="menu">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={requestLogout}
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </header>

      <style>{`
        .careers-header-layout {
          display: flex;
          align-items: center;
          width: 100%;
          box-sizing: border-box;
          gap: 20px;
        }

        .careers-header-layout .careers-header-nav {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 24px;
          margin-left: auto;
        }

        .careers-header-account {
          position: relative;
          flex-shrink: 0;
          margin-left: 12px;
        }

        .careers-header-account .pd-public-login {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          white-space: nowrap;
          cursor: pointer;
          font: inherit;
        }

        .careers-account-menu {
          position: absolute;
          top: calc(100% + 8px);
          right: 0;
          z-index: 1000;
          min-width: 160px;
          padding: 6px;
          background: #fff;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
        }

        .careers-account-menu button {
          display: flex;
          align-items: center;
          gap: 9px;
          width: 100%;
          padding: 11px 12px;
          border: 0;
          border-radius: 7px;
          background: transparent;
          color: #dc2626;
          font: inherit;
          text-align: left;
          cursor: pointer;
        }

        .careers-account-menu button:hover {
          background: #fef2f2;
        }

        @media (max-width: 760px) {
          .careers-header-layout {
            flex-wrap: wrap;
            gap: 14px;
          }

          .careers-header-layout .careers-header-nav {
            order: 3;
            width: 100%;
            justify-content: flex-start;
            margin-left: 0;
            gap: 18px;
            overflow-x: auto;
          }

          .careers-header-account {
            margin-left: auto;
          }
        }
      `}</style>

      <section className="careers-hero">
        <span className="careers-eyebrow">CAREERS AT PEOPLEDESK</span>

        <h1>Find work that moves you forward.</h1>

        <p>
          Explore opportunities, discover your next role, and take the
          next step in your career.
        </p>
      </section>

      <section className="careers-content" id="open-positions">
        {success && (
          <div className="careers-alert success" role="status">
            {success}
          </div>
        )}

        <div className="careers-section-heading">
          <div>
            <h2>Explore open positions</h2>
            <p>Select a job to see the full description and requirements.</p>
          </div>

          {!loading && !loadError && (
            <span className="careers-job-count">
              {jobs.length} {jobs.length === 1 ? 'job' : 'jobs'} available
            </span>
          )}
        </div>

        {loading ? (
          <div className="careers-state">
            <div className="careers-spinner" />
            <p>Loading available jobs...</p>
          </div>
        ) : loadError ? (
          <div className="careers-state">
            <h3>Unable to load jobs</h3>
            <p>{loadError}</p>

            <button
              type="button"
              className="careers-primary-button"
              onClick={() => void loadJobs()}
            >
              <RotateCcw size={16} /> Try again
            </button>
          </div>
        ) : jobs.length === 0 ? (
          <div className="careers-state">
            <BriefcaseBusiness size={36} />
            <h3>No current openings</h3>
            <p>
              We don&apos;t have any open positions right now. Please check
              back later.
            </p>
          </div>
        ) : (
          <div className="careers-browser">
            <aside className="careers-job-list" aria-label="Available jobs">
              {jobs.map(job => (
                <button
                  type="button"
                  key={job.id}
                  className={`careers-job-card ${
                    selectedJob?.id === job.id ? 'is-selected' : ''
                  }`}
                  onClick={() => selectJob(job)}
                  aria-pressed={selectedJob?.id === job.id}
                >
                  <span className="careers-card-top">
                    <span className="careers-job-icon">
                      <BriefcaseBusiness size={19} />
                    </span>

                    <ChevronRight
                      size={18}
                      className="careers-card-arrow"
                    />
                  </span>

                  <strong className="careers-card-title">{job.title}</strong>

                  <span className="careers-card-department">
                    <MapPin size={13} /> {job.department || 'General'}
                  </span>

                  <span className="careers-card-tags">
                    <span>{formatEmploymentType(job.employment_type)}</span>

                    {job.closing_date && (
                      <span>Closes {formatDate(job.closing_date)}</span>
                    )}
                  </span>

                  <span className="careers-card-description">
                    {job.description ||
                      'Join our team and contribute your skills.'}
                  </span>

                  <span className="careers-card-salary">
                    {formatSalary(job)}
                  </span>
                </button>
              ))}
            </aside>

            <section className="careers-detail-panel" aria-live="polite">
              {selectedJob &&
                (applying ? (
                  <div className="careers-application">
                    <button
                      type="button"
                      className="careers-back-button"
                      onClick={() => {
                        setApplying(false)
                        setError('')
                      }}
                      disabled={submitting}
                    >
                      <ArrowLeft size={16} /> Back to job details
                    </button>

                    <div className="careers-detail-heading">
                      <span className="careers-eyebrow">JOB APPLICATION</span>
                      <h2>{selectedJob.title}</h2>
                      <p>
                        {selectedJob.department || 'General'} ·{' '}
                        {formatEmploymentType(selectedJob.employment_type)}
                      </p>
                    </div>

                    {error && (
                      <div className="careers-alert error" role="alert">
                        {error}
                      </div>
                    )}

                    <form
                      className="careers-form"
                      onSubmit={submitApplication}
                    >
                      <div className="careers-form-heading">
                        <h3>Your information</h3>
                        <p>Fields marked with * are required.</p>
                      </div>

                      <div className="careers-form-grid">
                        <label className="careers-field">
                          <span>Full name *</span>
                          <input
                            type="text"
                            autoComplete="name"
                            maxLength={150}
                            value={fullName}
                            onChange={event => setFullName(event.target.value)}
                            placeholder="Enter your full name"
                            required
                          />
                        </label>

                        <label className="careers-field">
                          <span>Email address *</span>
                          <input
                            type="email"
                            autoComplete="email"
                            maxLength={254}
                            value={email}
                            onChange={event => setEmail(event.target.value)}
                            placeholder="you@example.com"
                            required
                          />
                        </label>

                        <label className="careers-field careers-full-width">
                          <span>Phone number *</span>
                          <input
                            type="tel"
                            autoComplete="tel"
                            maxLength={30}
                            value={phone}
                            onChange={event => setPhone(event.target.value)}
                            placeholder="Enter your phone number"
                            required
                          />
                        </label>

                        <label className="careers-field careers-full-width">
                          <span>Cover letter</span>
                          <textarea
                            rows={4}
                            maxLength={10000}
                            value={coverLetter}
                            onChange={event =>
                              setCoverLetter(event.target.value)
                            }
                            placeholder="Tell us why you're a good fit for this role..."
                          />
                        </label>

                        <div className="careers-field careers-full-width">
                          <span>
                            Resume / CV (PDF, DOC, or DOCX; max 5 MB)
                          </span>

                          <label className="careers-upload">
                            <Upload size={20} />
                            <span>
                              {resume ? resume.name : 'Choose your resume'}
                            </span>
                            <input
                              type="file"
                              accept=".pdf,.doc,.docx"
                              onChange={event =>
                                setResume(event.target.files?.[0] || null)
                              }
                            />
                          </label>

                          {resume && (
                            <button
                              type="button"
                              className="careers-remove-file"
                              onClick={() => setResume(null)}
                              disabled={submitting}
                            >
                              Remove selected file
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="careers-form-actions">
                        <button
                          type="button"
                          className="careers-cancel-button"
                          onClick={() => {
                            setApplying(false)
                            setError('')
                          }}
                          disabled={submitting}
                        >
                          Cancel
                        </button>

                        <button
                          type="submit"
                          className="careers-primary-button"
                          disabled={submitting || authLoading}
                        >
                          <Send size={16} />
                          {submitting ? 'Submitting...' : 'Submit application'}
                        </button>
                      </div>
                    </form>
                  </div>
                ) : (
                  <div className="careers-job-detail">
                    <div className="careers-detail-heading">
                      <div className="careers-detail-title-row">
                        <span className="careers-job-icon large">
                          <BriefcaseBusiness size={24} />
                        </span>
                        <span className="careers-open-badge">
                          Open position
                        </span>
                      </div>

                      <h2>{selectedJob.title}</h2>

                      <p className="careers-detail-department">
                        <MapPin size={15} />{' '}
                        {selectedJob.department || 'General'}
                      </p>

                      <div className="careers-detail-meta">
                        <span>
                          <Clock3 size={15} />
                          {formatEmploymentType(selectedJob.employment_type)}
                        </span>
                        <span>
                          <Users size={15} />
                          {selectedJob.vacancies}{' '}
                          {selectedJob.vacancies === 1
                            ? 'vacancy'
                            : 'vacancies'}
                        </span>
                      </div>

                      <div className="careers-detail-salary">
                        <span>Salary range</span>
                        <strong>{formatSalary(selectedJob)}</strong>
                      </div>

                      <button
                        type="button"
                        className="careers-primary-button careers-apply-button"
                        onClick={openApplication}
                        disabled={authLoading || submitting}
                      >
                        {authLoading ? 'Checking login...' : 'Apply for this job'}
                        <ChevronRight size={17} />
                      </button>
                    </div>

                    <div className="careers-detail-section">
                      <h3>About the role</h3>
                      <p>
                        {selectedJob.description ||
                          'Join our team and contribute your skills to meaningful work.'}
                      </p>
                    </div>

                    <div className="careers-detail-section">
                      <h3>Requirements</h3>
                      <p>
                        {selectedJob.requirements ||
                          'Specific requirements have not been provided for this position.'}
                      </p>
                    </div>

                    <div className="careers-detail-section careers-deadline">
                      <CalendarDays size={18} />
                      <div>
                        <strong>Application deadline</strong>
                        <p>{formatDate(selectedJob.closing_date)}</p>
                      </div>
                    </div>

                    <div className="careers-detail-bottom">
                      <span>Interested in this opportunity?</span>
                      <button
                        type="button"
                        className="careers-primary-button"
                        onClick={openApplication}
                        disabled={authLoading || submitting}
                      >
                        Apply now <Send size={15} />
                      </button>
                    </div>
                  </div>
                ))}
            </section>
          </div>
        )}
      </section>

      <footer className="careers-footer">
        <p>PeopleDesk Careers · Find your next opportunity with us.</p>
      </footer>
    </main>
  )
}
