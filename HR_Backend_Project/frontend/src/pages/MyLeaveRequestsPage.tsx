import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { api } from '../api/client'
import { RefreshCw } from 'lucide-react'
import './MyLeaveRequestsPage.css'

interface LeaveRequest {
  id: number
  leave_type: string
  start_date: string
  end_date: string
  reason: string
  status: string
  review_note: string
  created_at: string
}

interface PaginatedLeaveRequests {
  results: LeaveRequest[]
}

export default function MyLeaveRequestsPage() {
  const [requests, setRequests] = useState<LeaveRequest[]>([])
  const [leaveType, setLeaveType] = useState('ANNUAL')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [reason, setReason] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const loadRequests = useCallback(async (showLoading = false) => {
    if (showLoading) {
      setRefreshing(true)
    }

    setError('')

    try {
      const response = await api.get<
        LeaveRequest[] | PaginatedLeaveRequests
      >('my-leave-requests/')

      const data = response.data

      let items: LeaveRequest[]

      if (Array.isArray(data)) {
        items = data
      } else if (data && Array.isArray(data.results)) {
        items = data.results
      } else {
        throw new Error('Unexpected leave request response.')
      }

      setRequests(items)
    } catch {
      setError('Unable to refresh leave history. Please try again.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    void loadRequests()

    function refreshWhenVisible() {
      if (document.visibilityState === 'visible') {
        void loadRequests(true)
      }
    }

    window.addEventListener('focus', refreshWhenVisible)
    document.addEventListener('visibilitychange', refreshWhenVisible)

    return () => {
      window.removeEventListener('focus', refreshWhenVisible)
      document.removeEventListener(
        'visibilitychange',
        refreshWhenVisible,
      )
    }
  }, [loadRequests])

  async function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    setError('')

    if (!startDate || !endDate) {
      setError('Please select both leave dates.')
      return
    }

    if (endDate < startDate) {
      setError('End date cannot be before start date.')
      return
    }

    if (reason.trim().length < 5) {
      setError('Please enter a reason with at least 5 characters.')
      return
    }

    setSubmitting(true)

    try {
      await api.post('my-leave-requests/', {
        leave_type: leaveType,
        start_date: startDate,
        end_date: endDate,
        reason: reason.trim(),
      })

      await loadRequests()

      setMessage('Your leave request was submitted successfully.')
      setStartDate('')
      setEndDate('')
      setReason('')
      setLeaveType('ANNUAL')
    } catch {
      setError(
        'Unable to submit your request. Check your employee profile and try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  function formatDate(value: string) {
    if (!value) return '—'

    return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  function formatLeaveType(value: string) {
    const types: Record<string, string> = {
      ANNUAL: 'Annual Leave',
      SICK: 'Sick Leave',
      PERSONAL: 'Personal Leave',
      UNPAID: 'Unpaid Leave',
    }

    return types[value] || value.replaceAll('_', ' ')
  }

  function formatStatus(value: string) {
    const normalized = (value || 'PENDING').toUpperCase()

    const labels: Record<string, string> = {
      PENDING: 'Pending',
      APPROVED: 'Approved',
      REJECTED: 'Rejected',
    }

    return labels[normalized] || normalized.replaceAll('_', ' ')
  }

  return (
    <main className="leave-page">
      <header className="leave-page-header">
        <div>
          <span className="leave-eyebrow">TIME OFF</span>
          <h1>My Leave Requests</h1>
          <p>
            Request time off and keep track of your leave applications.
          </p>
        </div>

        <div className="leave-header-icon" aria-hidden="true">
          <span>▣</span>
        </div>
      </header>

      <section className="leave-card">
        <div className="leave-card-heading">
          <div className="leave-heading-icon" aria-hidden="true">
            +
          </div>
          <div>
            <h2>Request time off</h2>
            <p>Complete the details below for HR review.</p>
          </div>
        </div>

        <form onSubmit={submitRequest} className="leave-form">
          <div className="leave-form-grid">
            <label className="leave-field">
              <span>
                Leave type <span className="required">*</span>
              </span>
              <select
                value={leaveType}
                onChange={(event) => setLeaveType(event.target.value)}
                disabled={submitting}
              >
                <option value="ANNUAL">Annual Leave</option>
                <option value="SICK">Sick Leave</option>
                <option value="PERSONAL">Personal Leave</option>
                <option value="UNPAID">Unpaid Leave</option>
              </select>
            </label>

            <label className="leave-field">
              <span>
                Start date <span className="required">*</span>
              </span>
              <input
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                required
                disabled={submitting}
              />
            </label>

            <label className="leave-field">
              <span>
                End date <span className="required">*</span>
              </span>
              <input
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(event) => setEndDate(event.target.value)}
                required
                disabled={submitting}
              />
            </label>

            <label className="leave-field leave-field-full">
              <span>
                Reason for leave <span className="required">*</span>
              </span>
              <textarea
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                required
                minLength={5}
                maxLength={1000}
                rows={4}
                placeholder="Briefly explain why you need time off..."
                disabled={submitting}
              />
              <small>Enter at least 5 characters.</small>
            </label>
          </div>

          {message && (
            <div className="leave-alert leave-alert-success" role="status">
              ✓ {message}
            </div>
          )}

          {error && (
            <div className="leave-alert leave-alert-error" role="alert">
              {error}
            </div>
          )}

          <div className="leave-form-footer">
            <span className="leave-required-note">
              <span className="required">*</span> Required fields
            </span>

            <button
              className="leave-submit-button"
              type="submit"
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : 'Submit request'}
              {!submitting && <span aria-hidden="true"> →</span>}
            </button>
          </div>
        </form>
      </section>

      <section className="leave-card leave-history-card">
        <div className="leave-history-heading">
          <div>
            <h2>Leave history</h2>
            <p>
              Review your submitted requests and their current status.
            </p>
          </div>

          <div className="leave-history-actions">
            <span className="leave-count">
              {requests.length}{' '}
              {requests.length === 1 ? 'request' : 'requests'}
            </span>

            <button
              type="button"
              className="leave-refresh-button"
              onClick={() => void loadRequests(true)}
              disabled={refreshing || loading}
            >
              <RefreshCw
                size={16}
                className={refreshing ? 'leave-refresh-spinning' : ''}
              />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>

        {loading ? (
          <div className="leave-empty-state">
            <p>Loading your leave history...</p>
          </div>
        ) : (
          <div className="leave-table-scroll">
            <table className="leave-table">
              <thead>
                <tr>
                  <th>Leave type</th>
                  <th>Start date</th>
                  <th>End date</th>
                  <th>Status</th>
                  <th>Reason</th>
                  <th>HR note</th>
                </tr>
              </thead>

              <tbody>
                {requests.map((request) => {
                  const status = (request.status || 'PENDING').toUpperCase()

                  return (
                    <tr key={request.id}>
                      <td className="leave-type-cell">
                        {formatLeaveType(request.leave_type)}
                      </td>
                      <td>{formatDate(request.start_date)}</td>
                      <td>{formatDate(request.end_date)}</td>
                      <td>
                        <span
                          className={`leave-status leave-status-${status.toLowerCase()}`}
                        >
                          {formatStatus(status)}
                        </span>
                      </td>
                      <td className="leave-reason-cell">
                        {request.reason}
                      </td>
                      <td className="leave-review-note-cell">
                        {request.review_note?.trim() || '—'}
                      </td>
                    </tr>
                  )
                })}

                {requests.length === 0 && (
                  <tr>
                    <td colSpan={6}>
                      <div className="leave-empty-state">
                        <div
                          className="leave-empty-icon"
                          aria-hidden="true"
                        >
                          ▤
                        </div>
                        <h3>No leave requests yet</h3>
                        <p>
                          Your submitted leave applications will appear here.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}
