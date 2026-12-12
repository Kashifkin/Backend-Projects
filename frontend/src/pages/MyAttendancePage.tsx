
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  Clock3,
  Search,
  RefreshCw,
  LogIn,
  LogOut,
  CheckCircle2,
  History,
} from 'lucide-react'
import { api } from '../api/client'
import './MyAttendancePage.css'

type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'HALF_DAY'
type AttendanceAction = 'check-in' | 'check-out'

interface Attendance {
  id: number
  date: string
  check_in: string | null
  check_out: string | null
  status: AttendanceStatus
  notes?: string
}

const statuses: { value: AttendanceStatus; label: string }[] = [
  { value: 'PRESENT', label: 'Present' },
  { value: 'ABSENT', label: 'Absent' },
  { value: 'LATE', label: 'Late' },
  { value: 'HALF_DAY', label: 'Half Day' },
]

function getList<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[]

  if (
    data &&
    typeof data === 'object' &&
    'results' in data &&
    Array.isArray((data as { results: unknown }).results)
  ) {
    return (data as { results: T[] }).results
  }

  return []
}

function getLocalDateString() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function formatDate(value: string) {
  if (!value) return '—'

  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatTime(value: string | null | undefined) {
  if (!value) return '—'

  const match = value.match(/^(\d{1,2}):(\d{2})/)
  if (!match) return value

  const hours = Number(match[1])
  const minutes = match[2]
  const period = hours >= 12 ? 'PM' : 'AM'
  const displayHours = hours % 12 || 12

  return `${displayHours}:${minutes} ${period}`
}

function getErrorMessage(error: unknown) {
  if (error && typeof error === 'object' && 'response' in error) {
    const response = (
      error as { response?: { data?: unknown } }
    ).response

    const data = response?.data

    if (typeof data === 'string') return data

    if (data && typeof data === 'object') {
      const details = data as Record<string, unknown>

      if (typeof details.detail === 'string') {
        return details.detail
      }

      const messages = Object.values(details).flatMap((value) =>
        Array.isArray(value) ? value : [value],
      )

      const message = messages.find(
        (value): value is string => typeof value === 'string',
      )

      if (message) return message
    }
  }

  return 'Something went wrong. Please try again.'
}

function getStatusLabel(status: AttendanceStatus) {
  return statuses.find((item) => item.value === status)?.label ?? status
}

export default function MyAttendancePage() {
  const [records, setRecords] = useState<Attendance[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] =
    useState<AttendanceAction | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const today = getLocalDateString()

  const loadAttendance = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true)
    setError('')

    try {
      const response = await api.get('my-attendance/')
      setRecords(getList<Attendance>(response.data))
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadAttendance()
  }, [loadAttendance])

  const todayRecord = useMemo(
    () => records.find((record) => record.date === today),
    [records, today],
  )

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase()

    return records.filter((record) => {
      const matchesSearch =
        !query ||
        record.date.toLowerCase().includes(query) ||
        formatDate(record.date).toLowerCase().includes(query)

      const matchesStatus =
        statusFilter === 'ALL' || record.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [records, search, statusFilter])

  const summary = useMemo(
    () => ({
      total: records.length,
      present: records.filter((item) => item.status === 'PRESENT').length,
      late: records.filter((item) => item.status === 'LATE').length,
      absent: records.filter((item) => item.status === 'ABSENT').length,
    }),
    [records],
  )

  const handleAttendanceAction = async (action: AttendanceAction) => {
    setActionLoading(action)
    setError('')
    setSuccess('')

    try {
      await api.post(`my-attendance/${action}/`)
      await loadAttendance(false)

      setSuccess(
        action === 'check-in'
          ? 'You have successfully clocked in.'
          : 'You have successfully clocked out.',
      )
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setActionLoading(null)
    }
  }

  const canCheckIn = !todayRecord?.check_in
  const canCheckOut = Boolean(todayRecord?.check_in) &&
    !todayRecord?.check_out

  return (
    <main className="my-attendance-page">
      <header className="my-attendance-header">
        <div>
          <span className="my-attendance-eyebrow">MY WORKSPACE</span>
          <h1>My Attendance</h1>
          <p>Track your daily attendance and review your work history.</p>
        </div>

        <button
          type="button"
          className="my-attendance-refresh"
          onClick={() => void loadAttendance()}
          disabled={loading || actionLoading !== null}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </header>

      {error && (
        <div className="my-attendance-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="my-attendance-success" role="status">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      <section className="my-attendance-summary">
        <article className="my-attendance-stat">
          <span className="my-attendance-stat-icon">
            <CalendarDays size={19} />
          </span>
          <p>Total Records</p>
          <strong>{summary.total}</strong>
        </article>

        <article className="my-attendance-stat">
          <span className="my-attendance-stat-icon">
            <CheckCircle2 size={19} />
          </span>
          <p>Present</p>
          <strong>{summary.present}</strong>
        </article>

        <article className="my-attendance-stat">
          <span className="my-attendance-stat-icon">
            <Clock3 size={19} />
          </span>
          <p>Late</p>
          <strong>{summary.late}</strong>
        </article>

        <article className="my-attendance-stat">
          <span className="my-attendance-stat-icon">
            <CalendarDays size={19} />
          </span>
          <p>Absent</p>
          <strong>{summary.absent}</strong>
        </article>
      </section>

      <section className="my-attendance-panel">
        <div className="my-attendance-panel-heading">
          <div>
            <h2>Today's Attendance</h2>
            <p>
              {new Date().toLocaleDateString(undefined, {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
          </div>

          <span
            className={`my-attendance-status ${
              todayRecord
                ? todayRecord.status.toLowerCase().replace('_', '-')
                : 'not-checked-in'
            }`}
          >
            {todayRecord
              ? getStatusLabel(todayRecord.status)
              : 'Not checked in'}
          </span>
        </div>

        <div className="my-attendance-today-times">
          <div>
            <span>Check In</span>
            <strong>{formatTime(todayRecord?.check_in)}</strong>
          </div>

          <div>
            <span>Check Out</span>
            <strong>{formatTime(todayRecord?.check_out)}</strong>
          </div>
        </div>

        <div className="my-attendance-actions">
          <button
            type="button"
            onClick={() => void handleAttendanceAction('check-in')}
            disabled={
              loading ||
              actionLoading !== null ||
              !canCheckIn
            }
          >
            <LogIn size={17} />
            {actionLoading === 'check-in' ? 'Clocking In...' : 'Clock In'}
          </button>

          <button
            type="button"
            onClick={() => void handleAttendanceAction('check-out')}
            disabled={
              loading ||
              actionLoading !== null ||
              !canCheckOut
            }
          >
            <LogOut size={17} />
            {actionLoading === 'check-out' ? 'Clocking Out...' : 'Clock Out'}
          </button>
        </div>

        {todayRecord?.check_out && (
          <p className="my-attendance-complete">
            <CheckCircle2 size={16} />
            Your attendance for today is complete.
          </p>
        )}
      </section>

      <section className="my-attendance-panel">
        <div className="my-attendance-panel-heading">
          <div>
            <h2>
              <History size={19} />
              Attendance History
            </h2>
            <p>Your personal attendance records</p>
          </div>

          <span>{filteredRecords.length} records</span>
        </div>

        <div className="my-attendance-filters">
          <label className="my-attendance-search">
            <Search size={17} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by date..."
            />
          </label>

          <select
            aria-label="Filter attendance by status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="ALL">All statuses</option>
            {statuses.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="my-attendance-state" role="status">
            Loading your attendance...
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="my-attendance-state">
            <CalendarDays size={30} />
            <h3>No attendance records found</h3>
            <p>
              {records.length === 0
                ? 'Your attendance records will appear here after you clock in.'
                : 'Try changing your search or status filter.'}
            </p>
          </div>
        ) : (
          <div className="my-attendance-table-wrapper">
            <table className="my-attendance-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record.id}>
                    <td>{formatDate(record.date)}</td>
                    <td>{formatTime(record.check_in)}</td>
                    <td>{formatTime(record.check_out)}</td>
                    <td>
                      <span
                        className={`my-attendance-status ${
                          record.status.toLowerCase().replace('_', '-')
                        }`}
                      >
                        {getStatusLabel(record.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}
