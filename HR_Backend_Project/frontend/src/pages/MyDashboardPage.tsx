
import { useEffect, useState } from 'react'
import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  IdCard,
  UserRound,
} from 'lucide-react'
import { api } from '../api/client'
import './MyDashboardPage.css'

interface EmployeeProfile {
  id: number
  employee_id: string
  full_name: string
  email: string
  job_title: string
  status: string
  department_name?: string
  hire_date: string
  profile_picture?: string | null
}

function formatHireDate(value: string) {
  if (!value) return 'Not available'

  const date = new Date(`${value.slice(0, 10)}T00:00:00`)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

export default function MyDashboardPage() {
  const [employee, setEmployee] = useState<EmployeeProfile | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    api
      .get<EmployeeProfile>('my-profile/')
      .then((response) => {
        if (isMounted) {
          setEmployee(response.data)
        }
      })
      .catch(() => {
        if (isMounted) {
          setError(
            'Unable to load your employee profile. Please contact HR if your account is not linked.'
          )
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [])

  if (loading) {
    return (
      <main className="my-dashboard-page">
        <div className="my-dashboard-state" role="status">
          <span className="my-dashboard-loader" />
          <p>Loading your dashboard...</p>
        </div>
      </main>
    )
  }

  if (error || !employee) {
    return (
      <main className="my-dashboard-page">
        <section className="my-dashboard-message" role="alert">
          <span className="my-dashboard-message-icon">
            <UserRound size={22} />
          </span>
          <h2>Unable to load your dashboard</h2>
          <p>
            {error || 'Employee profile not found.'}
          </p>
        </section>
      </main>
    )
  }

  const employmentStatus = employee.status || 'Not specified'
  const normalizedStatus = employmentStatus.toLowerCase()
  const isActive = normalizedStatus === 'active'

  return (
    <main className="my-dashboard-page">
      <header className="my-dashboard-header">
        <div>
          <span className="my-dashboard-eyebrow">
            MY WORKSPACE
          </span>
          <h1>My Dashboard</h1>
          <p>Your personal overview of your PeopleDesk employee profile.</p>
        </div>

        <div className="my-dashboard-date">
          <CalendarDays size={17} />
          <span>
            {new Date().toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </span>
        </div>
      </header>

      <section className="my-dashboard-welcome">
        <div className="my-dashboard-welcome-content">
          <span className="my-dashboard-welcome-label">
            YOUR EMPLOYEE WORKSPACE
          </span>
          <h2>Welcome back, {employee.full_name || 'Employee'}!</h2>
          <p>
            Here is your employee overview. Your profile information
            is available below.
          </p>
        </div>

        <div className="my-dashboard-avatar">
  {employee.profile_picture ? (
    <img
      src={
        employee.profile_picture.startsWith('http')
          ? employee.profile_picture
          : `http://127.0.0.1:8000${employee.profile_picture}`
      }
      alt={`${employee.full_name}'s profile`}
      className="my-dashboard-avatar-image"
    />
  ) : (
    getInitials(employee.full_name || 'Employee')
  )}
</div>
      </section>

      <section className="my-dashboard-section">
        <div className="my-dashboard-section-heading">
          <div>
            <h2>Employee Overview</h2>
            <p>Your employment information at a glance.</p>
          </div>

          <span className="my-dashboard-section-count">
            <UserRound size={15} />
            My Profile
          </span>
        </div>

        <div className="my-dashboard-grid">
          <article className="my-dashboard-card">
            <div className="my-dashboard-card-top">
              <span className="my-dashboard-card-icon">
                <IdCard size={20} />
              </span>
              <span className="my-dashboard-card-label">
                Employee ID
              </span>
            </div>
            <h3 className="my-dashboard-card-value">
              {employee.employee_id || 'Not assigned'}
            </h3>
            <p className="my-dashboard-card-description">
              Your unique employee identifier
            </p>
          </article>

          <article className="my-dashboard-card">
            <div className="my-dashboard-card-top">
              <span className="my-dashboard-card-icon">
                <BriefcaseBusiness size={20} />
              </span>
              <span className="my-dashboard-card-label">
                Job Title
              </span>
            </div>
            <h3 className="my-dashboard-card-value">
              {employee.job_title || 'Not assigned'}
            </h3>
            <p className="my-dashboard-card-description">
              Your current position
            </p>
          </article>

          <article className="my-dashboard-card">
            <div className="my-dashboard-card-top">
              <span className="my-dashboard-card-icon">
                <Building2 size={20} />
              </span>
              <span className="my-dashboard-card-label">
                Department
              </span>
            </div>
            <h3 className="my-dashboard-card-value">
              {employee.department_name || 'Not assigned'}
            </h3>
            <p className="my-dashboard-card-description">
              Your assigned department
            </p>
          </article>

          <article className="my-dashboard-card">
            <div className="my-dashboard-card-top">
              <span className="my-dashboard-card-icon">
                <CheckCircle2 size={20} />
              </span>
              <span className="my-dashboard-card-label">
                Employment Status
              </span>
            </div>
            <h3 className="my-dashboard-card-value">
              <span
                className={`my-dashboard-status ${
                  isActive ? 'is-active' : 'is-other'
                }`}
              >
                <span className="my-dashboard-status-dot" />
                {employmentStatus}
              </span>
            </h3>
            <p className="my-dashboard-card-description">
              Your current employment status
            </p>
          </article>

          <article className="my-dashboard-card my-dashboard-hire-card">
            <div className="my-dashboard-card-top">
              <span className="my-dashboard-card-icon">
                <Clock3 size={20} />
              </span>
              <span className="my-dashboard-card-label">
                Hire Date
              </span>
            </div>
            <h3 className="my-dashboard-card-value">
              {formatHireDate(employee.hire_date)}
            </h3>
            <p className="my-dashboard-card-description">
              Your recorded employment start date
            </p>
          </article>
        </div>
      </section>

      <section className="my-dashboard-profile">
        <div className="my-dashboard-profile-heading">
          <span className="my-dashboard-card-icon">
            <UserRound size={20} />
          </span>
          <div>
            <h2>Profile Information</h2>
            <p>Your basic employee account details.</p>
          </div>
        </div>

        <div className="my-dashboard-profile-details">
          <div className="my-dashboard-detail">
            <span>Full Name</span>
            <strong>{employee.full_name || 'Not provided'}</strong>
          </div>
          <div className="my-dashboard-detail">
            <span>Email Address</span>
            <strong className="my-dashboard-email">
              {employee.email || 'Not provided'}
            </strong>
          </div>
        </div>
      </section>
    </main>
  )
}
