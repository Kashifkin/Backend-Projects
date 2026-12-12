
import { useCallback, useEffect, useState } from 'react'
import {
  Check,
  X,
  RefreshCw,
  ClipboardList,
  CalendarDays,
  UserRound,
  Clock,
} from 'lucide-react'
import { api, errorMessage } from '../api'
import './LeaveApprovals.css'

interface LeaveRequest {
  id: number
  leave_type: string
  start_date: string
  end_date: string
  reason: string
  status: string
  review_note: string
  created_at: string
  employee?: number
  employee_name?: string
  employee_id?: string
}

type LeaveStatus = 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'

interface PaginatedResponse<T> {
  results: T[]
}

function getRequests(
  data: LeaveRequest[] | PaginatedResponse<LeaveRequest>,
): LeaveRequest[] {
  if (Array.isArray(data)) return data
  return Array.isArray(data?.results) ? data.results : []
}

function formatDate(value: string) {
  if (!value) return '—'

  return new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString(
    undefined,
    {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    },
  )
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
    PENDING: 'Pending review',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
  }

  return labels[normalized] || normalized.replaceAll('_', ' ')
}

export default function LeaveApprovalsPage() {
  const [requests, setRequests] = useState<LeaveRequest[]>([])
  const [status, setStatus] = useState<LeaveStatus>('PENDING')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [reviewNotes, setReviewNotes] = useState<Record<number, string>>({})

  const loadRequests = useCallback(async (manualRefresh = false) => {
    setError('')

    if (manualRefresh) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }

    try {
      const response = await api.get<
        LeaveRequest[] | PaginatedResponse<LeaveRequest>
      >('leave-requests/', {
        params: status === 'ALL' ? {} : { status },
      })

      setRequests(getRequests(response.data))
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [status])

  useEffect(() => {
    void loadRequests()
  }, [loadRequests])

  async function reviewRequest(
    request: LeaveRequest,
    decision: 'approve' | 'reject',
  ) {
    const actionLabel = decision === 'approve' ? 'approve' : 'reject'

    if (
      !window.confirm(
        `Are you sure you want to ${actionLabel} leave request #${request.id}?`,
      )
    ) {
      return
    }

    setBusyId(request.id)
    setError('')
    setNotice('')

    try {
      await api.post(`leave-requests/${request.id}/${decision}/`, {
        review_note: reviewNotes[request.id]?.trim() || '',
      })

      setNotice(
        `Request #${request.id} was ${decision === 'approve' ? 'approved' : 'rejected'} successfully.`,
      )

      setReviewNotes((current) => {
        const updated = { ...current }
        delete updated[request.id]
        return updated
      })

      await loadRequests()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <main className="approvals-page">
      <header className="approvals-header">
        <div>
          <span className="approvals-eyebrow">PEOPLE OPERATIONS</span>
          <h1>Leave Approvals</h1>
          <p>
            Review employee requests, add a note, and record your decision.
          </p>
        </div>

        <button
          type="button"
          className="approvals-refresh"
          onClick={() => void loadRequests(true)}
          disabled={loading || refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? 'approvals-spinning' : ''}
          />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </header>

      {error && (
        <div className="approvals-alert approvals-alert-error" role="alert">
          {error}
        </div>
      )}

      {notice && (
        <div className="approvals-alert approvals-alert-success" role="status">
          {notice}
        </div>
      )}

      <section className="approvals-toolbar">
        <div>
          <label htmlFor="leave-status-filter">Show requests</label>
          <select
            id="leave-status-filter"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as LeaveStatus)
            }
          >
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="ALL">All requests</option>
          </select>
        </div>

        <span className="approvals-count">
          {requests.length} {requests.length === 1 ? 'request' : 'requests'}
        </span>
      </section>

      {loading ? (
        <div className="approvals-empty">
          <RefreshCw size={25} className="approvals-spinning" />
          <p>Loading leave requests...</p>
        </div>
      ) : requests.length === 0 ? (
        <div className="approvals-empty">
          <ClipboardList size={34} />
          <h2>No requests found</h2>
          <p>
            There are no leave requests matching this filter.
          </p>
        </div>
      ) : (
        <section className="approvals-list">
          {requests.map((request) => {
            const normalizedStatus = (
              request.status || 'PENDING'
            ).toUpperCase()

            const isPending = normalizedStatus === 'PENDING'
            const isBusy = busyId === request.id

            return (
              <article
                className="approval-card"
                key={request.id}
              >
                <div className="approval-card-header">
                  <div className="approval-person">
                    <div className="approval-avatar">
                      <UserRound size={21} />
                    </div>

                    <div>
                      <h2>
                        {request.employee_name?.trim() ||
                          (request.employee
                            ? `Employee #${request.employee}`
                            : `Leave request #${request.id}`)}
                      </h2>

                      <p>
                        Request #{request.id}
                        {request.employee_id
                          ? ` · ${request.employee_id}`
                          : ''}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`approval-status approval-status-${normalizedStatus.toLowerCase()}`}
                  >
                    <span className="approval-status-dot" />
                    {formatStatus(normalizedStatus)}
                  </span>
                </div>

                <div className="approval-details">
                  <div className="approval-detail">
                    <span className="approval-detail-label">
                      Leave type
                    </span>
                    <strong>{formatLeaveType(request.leave_type)}</strong>
                  </div>

                  <div className="approval-detail">
                    <span className="approval-detail-label">
                      <CalendarDays size={14} />
                      Start date
                    </span>
                    <strong>{formatDate(request.start_date)}</strong>
                  </div>

                  <div className="approval-detail">
                    <span className="approval-detail-label">
                      <CalendarDays size={14} />
                      End date
                    </span>
                    <strong>{formatDate(request.end_date)}</strong>
                  </div>

                  <div className="approval-detail">
                    <span className="approval-detail-label">
                      <Clock size={14} />
                      Submitted
                    </span>
                    <strong>{formatDate(request.created_at)}</strong>
                  </div>
                </div>

                <div className="approval-reason">
                  <h3>Reason for leave</h3>
                  <p>{request.reason || 'No reason provided.'}</p>
                </div>

                <div className="approval-review">
                  <label htmlFor={`review-note-${request.id}`}>
                    HR review note
                    <span>Optional</span>
                  </label>

                  {isPending ? (
                    <>
                      <textarea
                        id={`review-note-${request.id}`}
                        className="approval-note-input"
                        placeholder="Write a clear note for the employee..."
                        rows={3}
                        maxLength={1000}
                        value={reviewNotes[request.id] || ''}
                        disabled={busyId !== null}
                        onChange={(event) =>
                          setReviewNotes((current) => ({
                            ...current,
                            [request.id]: event.target.value,
                          }))
                        }
                      />

                      <div className="approval-note-hint">
                        This note will appear in the employee's leave history.
                      </div>

                      <div className="approval-actions">
                        <button
                          type="button"
                          className="approval-button approval-button-approve"
                          disabled={busyId !== null}
                          onClick={() =>
                            void reviewRequest(request, 'approve')
                          }
                        >
                          <Check size={17} />
                          {isBusy ? 'Saving...' : 'Approve request'}
                        </button>

                        <button
                          type="button"
                          className="approval-button approval-button-reject"
                          disabled={busyId !== null}
                          onClick={() =>
                            void reviewRequest(request, 'reject')
                          }
                        >
                          <X size={17} />
                          {isBusy ? 'Saving...' : 'Reject request'}
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="approval-saved-note">
                      {request.review_note?.trim() ||
                        'No review note was provided.'}
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </section>
      )}
    </main>
  )
}
