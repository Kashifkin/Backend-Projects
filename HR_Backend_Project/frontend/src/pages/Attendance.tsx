
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  Clock3,
  Search,
  RefreshCw,
  CheckCircle2,
  History,
  Users,
} from 'lucide-react'
import { api } from '../api/client'
import './MyAttendancePage.css'

type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'HALF_DAY'

interface Attendance {
  id: number
  employee: number
  employee_name: string
  date: string
  check_in: string | null
  check_out: string | null
  status: AttendanceStatus
  notes?: string
}

interface Employee {
  id: number
  employee_id: string
  full_name: string
  status: string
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
  const period = hours >= 12 ? 'PM' : 'AM'
  const displayHours = hours % 12 || 12

  return `${displayHours}:${match[2]} ${period}`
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

      for (const value of Object.values(details)) {
        if (typeof value === 'string') return value

        if (Array.isArray(value)) {
          const message = value.find(
            (item): item is string => typeof item === 'string',
          )

          if (message) return message
        }
      }
    }
  }

  return 'Unable to load attendance data. Please try again.'
}

function getStatusLabel(status: AttendanceStatus) {
  return statuses.find((item) => item.value === status)?.label ?? status
}

function getToday() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export default function AttendancePage() {
  const [records, setRecords] = useState<Attendance[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [employeeFilter, setEmployeeFilter] = useState('ALL')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const params: Record<string, string> = {}

      if (dateFilter) params.date = dateFilter

      if (statusFilter !== 'ALL') {
        params.status = statusFilter
      }

      if (employeeFilter !== 'ALL') {
        params.employee = employeeFilter
      }

      const [attendanceResponse, employeeResponse] = await Promise.all([
        api.get('attendance/', { params }),
        api.get('employees/'),
      ])

      setRecords(getList<Attendance>(attendanceResponse.data))
      setEmployees(getList<Employee>(employeeResponse.data))
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [dateFilter, statusFilter, employeeFilter])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const employeeMap = useMemo(
    () => new Map(employees.map((employee) => [employee.id, employee])),
    [employees],
  )

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) return records

    return records.filter((record) => {
      const employee = employeeMap.get(record.employee)

      return (
        record.employee_name.toLowerCase().includes(query) ||
        (employee?.employee_id ?? '').toLowerCase().includes(query) ||
        record.date.toLowerCase().includes(query) ||
        formatDate(record.date).toLowerCase().includes(query)
      )
    })
  }, [records, search, employeeMap])

  const summary = useMemo(
    () => ({
      total: filteredRecords.length,
      present: filteredRecords.filter(
        (record) => record.status === 'PRESENT',
      ).length,
      late: filteredRecords.filter(
        (record) => record.status === 'LATE',
      ).length,
      absent: filteredRecords.filter(
        (record) => record.status === 'ABSENT',
      ).length,
    }),
    [filteredRecords],
  )

  const today = getToday()

  return (
    <main className="my-attendance-page">
      <header className="my-attendance-header">
        <div>
          <span className="my-attendance-eyebrow">
            HR WORKSPACE
          </span>
          <h1>Attendance Management</h1>
          <p>
            Monitor employee attendance, working times, and daily records.
          </p>
        </div>

        <button
          type="button"
          className="my-attendance-refresh"
          onClick={() => void loadData()}
          disabled={loading}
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

      <section className="my-attendance-summary">
        <article className="my-attendance-stat">
          <span className="my-attendance-stat-icon">
            <Users size={19} />
          </span>
          <p>Records</p>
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
            <h2>
              <History size={19} />
              Employee Attendance Records
            </h2>
            <p>
              Review attendance entries and employee working times.
            </p>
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
              placeholder="Search employee or date..."
            />
          </label>

          <select
            aria-label="Filter by employee"
            value={employeeFilter}
            onChange={(event) => setEmployeeFilter(event.target.value)}
          >
            <option value="ALL">All employees</option>
            {employees.map((employee) => (
              <option key={employee.id} value={String(employee.id)}>
                {employee.full_name} ({employee.employee_id})
              </option>
            ))}
          </select>

          <input
            aria-label="Filter by attendance date"
            type="date"
            value={dateFilter}
            onChange={(event) => setDateFilter(event.target.value)}
          />

          <select
            aria-label="Filter by attendance status"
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
            Loading employee attendance...
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="my-attendance-state">
            <CalendarDays size={30} />
            <h3>No attendance records found</h3>
            <p>
              Try changing the employee, date, status, or search filters.
            </p>
          </div>
        ) : (
          <div className="my-attendance-table-wrapper">
            <table className="my-attendance-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Employee ID</th>
                  <th>Date</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((record) => {
                  const employee = employeeMap.get(record.employee)

                  return (
                    <tr key={record.id}>
                      <td>{record.employee_name || '—'}</td>
                      <td>{employee?.employee_id || '—'}</td>
                      <td>{formatDate(record.date)}</td>
                      <td>{formatTime(record.check_in)}</td>
                      <td>{formatTime(record.check_out)}</td>
                      <td>
                        <span
                          className={`my-attendance-status ${record.status
                            .toLowerCase()
                            .replace('_', '-')}`}
                        >
                          {getStatusLabel(record.status)}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p style={{ fontSize: 12, opacity: 0.65, marginTop: 12 }}>
        Today's date: {formatDate(today)}
      </p>
    </main>
  )
}
