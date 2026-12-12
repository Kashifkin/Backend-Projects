import { useCallback, useEffect, useMemo, useState } from 'react'
import { Pencil, Plus, Search, RefreshCw, X } from 'lucide-react'
import { api } from '../api/client'
import './AttendanceManagementPage.css'

type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'HALF_DAY'

type Employee = {
  id: number
  full_name?: string
  first_name?: string
  last_name?: string
  employee_id?: string
  email?: string
}

type Attendance = {
  id: number
  employee: number
  employee_name?: string
  date: string
  check_in: string | null
  check_out: string | null
  status: AttendanceStatus
  notes: string
}

type AttendanceForm = {
  employee: string
  date: string
  check_in: string
  check_out: string
  status: AttendanceStatus
  notes: string
}

const statusOptions: { value: AttendanceStatus; label: string }[] = [
  { value: 'PRESENT', label: 'Present' },
  { value: 'ABSENT', label: 'Absent' },
  { value: 'LATE', label: 'Late' },
  { value: 'HALF_DAY', label: 'Half Day' },
]

const localToday = () =>
  new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10)

const emptyForm = (): AttendanceForm => ({
  employee: '',
  date: localToday(),
  check_in: '',
  check_out: '',
  status: 'PRESENT',
  notes: '',
})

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

function employeeName(employee: Employee) {
  return (
    employee.full_name ||
    [employee.first_name, employee.last_name].filter(Boolean).join(' ') ||
    employee.employee_id ||
    employee.email ||
    `Employee #${employee.id}`
  )
}

function formatTime(value: string | null) {
  if (!value) return '—'

  const match = value.match(/^(\d{1,2}):(\d{2})/)
  if (!match) return value

  const hours = Number(match[1])
  return `${hours % 12 || 12}:${match[2]} ${hours >= 12 ? 'PM' : 'AM'}`
}

function getErrorMessage(error: unknown) {
  if (error && typeof error === 'object' && 'response' in error) {
    const response = (error as {
      response?: { data?: unknown }
    }).response

    const data = response?.data

    if (typeof data === 'string') return data

    if (data && typeof data === 'object') {
      const messages = Object.values(data as Record<string, unknown>)
        .flatMap((value) => Array.isArray(value) ? value : [value])
        .filter((value): value is string => typeof value === 'string')

      if (messages.length) return messages[0]
    }
  }

  return 'Something went wrong. Please try again.'
}

export default function AttendanceManagementPage() {
  const [attendance, setAttendance] = useState<Attendance[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [dateFilter, setDateFilter] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingRecord, setEditingRecord] = useState<Attendance | null>(null)
  const [form, setForm] = useState<AttendanceForm>(emptyForm)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [attendanceResponse, employeesResponse] = await Promise.all([
        api.get('attendance/'),
        api.get('employees/'),
      ])

      setAttendance(getList<Attendance>(attendanceResponse.data))
      setEmployees(getList<Employee>(employeesResponse.data))
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const employeeNames = useMemo(
    () => new Map(employees.map((employee) => [
      employee.id,
      employeeName(employee),
    ])),
    [employees],
  )

  const filteredAttendance = useMemo(() => {
    const query = search.trim().toLowerCase()

    return attendance.filter((record) => {
      const name =
        record.employee_name ||
        employeeNames.get(record.employee) ||
        `Employee #${record.employee}`

      const matchesSearch =
        !query ||
        name.toLowerCase().includes(query) ||
        String(record.employee).includes(query) ||
        String(record.id).includes(query)

      const matchesStatus =
        statusFilter === 'ALL' || record.status === statusFilter

      const matchesDate = !dateFilter || record.date === dateFilter

      return matchesSearch && matchesStatus && matchesDate
    })
  }, [attendance, employeeNames, search, statusFilter, dateFilter])

  const summary = useMemo(() => ({
    total: filteredAttendance.length,
    present: filteredAttendance.filter((item) => item.status === 'PRESENT').length,
    late: filteredAttendance.filter((item) => item.status === 'LATE').length,
    absent: filteredAttendance.filter((item) => item.status === 'ABSENT').length,
  }), [filteredAttendance])

  function openCreateModal() {
    setEditingRecord(null)
    setForm(emptyForm())
    setError('')
    setModalOpen(true)
  }

  function openEditModal(record: Attendance) {
    setEditingRecord(record)
    setForm({
      employee: String(record.employee),
      date: record.date,
      check_in: record.check_in || '',
      check_out: record.check_out || '',
      status: record.status,
      notes: record.notes || '',
    })
    setError('')
    setModalOpen(true)
  }

  function closeModal() {
    if (saving) return

    setModalOpen(false)
    setEditingRecord(null)
    setForm(emptyForm())
  }

  function updateForm<K extends keyof AttendanceForm>(
    field: K,
    value: AttendanceForm[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (!editingRecord && !form.employee) {
      setError('Please select an employee.')
      return
    }

    if (!form.date) {
      setError('Please select a date.')
      return
    }

    setSaving(true)

    const payload = {
      date: form.date,
      check_in: form.check_in || null,
      check_out: form.check_out || null,
      status: form.status,
      notes: form.notes.trim(),
      ...(!editingRecord ? { employee: Number(form.employee) } : {}),
    }

    try {
      if (editingRecord) {
        await api.patch(`attendance/${editingRecord.id}/`, payload)
      } else {
        await api.post('attendance/', payload)
      }

      setModalOpen(false)
      setEditingRecord(null)
      setForm(emptyForm())
      await loadData()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="hr-attendance-page">
      <header className="hr-attendance-header">
        <div>
          <p className="hr-attendance-eyebrow">PEOPLEDESK / HR MANAGEMENT</p>
          <h1>Attendance Management</h1>
          <p>Review employee attendance and manage daily records.</p>
        </div>

        <div className="hr-attendance-header-actions">
          <button
            type="button"
            className="hr-attendance-secondary-button"
            onClick={() => void loadData()}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            type="button"
            className="hr-attendance-primary-button"
            onClick={openCreateModal}
          >
            <Plus size={17} />
            Add Attendance
          </button>
        </div>
      </header>

      {error && !modalOpen && (
        <div className="hr-attendance-error" role="alert">{error}</div>
      )}

      <section className="hr-attendance-summary">
        <div className="hr-attendance-stat">
          <span>Total Records</span>
          <strong>{summary.total}</strong>
        </div>
        <div className="hr-attendance-stat">
          <span>Present</span>
          <strong>{summary.present}</strong>
        </div>
        <div className="hr-attendance-stat">
          <span>Late</span>
          <strong>{summary.late}</strong>
        </div>
        <div className="hr-attendance-stat">
          <span>Absent</span>
          <strong>{summary.absent}</strong>
        </div>
      </section>

      <section className="hr-attendance-panel">
        <div className="hr-attendance-panel-heading">
          <div>
            <h2>Attendance Records</h2>
            <p>Search, filter, and update daily attendance.</p>
          </div>
          <span>{filteredAttendance.length} records</span>
        </div>

        <div className="hr-attendance-filters">
          <label className="hr-attendance-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search employee or record..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="ALL">All statuses</option>
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <input
            aria-label="Filter by date"
            type="date"
            value={dateFilter}
            onChange={(event) => setDateFilter(event.target.value)}
          />

          {dateFilter && (
            <button
              type="button"
              className="hr-attendance-clear-filter"
              onClick={() => setDateFilter('')}
            >
              Clear date
            </button>
          )}
        </div>

        {loading ? (
          <div className="hr-attendance-state" role="status">
            Loading attendance records...
          </div>
        ) : filteredAttendance.length === 0 ? (
          <div className="hr-attendance-state">
            <h3>No attendance records found</h3>
            <p>Try changing your filters or add an attendance record.</p>
          </div>
        ) : (
          <div className="hr-attendance-table-wrapper">
            <table className="hr-attendance-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Date</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Status</th>
                  <th>Notes</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredAttendance.map((record) => {
                  const name =
                    record.employee_name ||
                    employeeNames.get(record.employee) ||
                    `Employee #${record.employee}`

                  return (
                    <tr key={record.id}>
                      <td>
                        <div className="hr-attendance-employee">
                          <span className="hr-attendance-avatar">
                            {name.charAt(0).toUpperCase()}
                          </span>
                          <div>
                            <strong>{name}</strong>
                            <small>Employee #{record.employee}</small>
                          </div>
                        </div>
                      </td>
                      <td>{record.date}</td>
                      <td>{formatTime(record.check_in)}</td>
                      <td>{formatTime(record.check_out)}</td>
                      <td>
                        <span className={`hr-attendance-status ${record.status.toLowerCase().replace('_', '-')}`}>
                          {statusOptions.find((item) => item.value === record.status)?.label || record.status}
                        </span>
                      </td>
                      <td className="hr-attendance-notes">{record.notes || '—'}</td>
                      <td>
                        <button
                          type="button"
                          className="hr-attendance-edit-button"
                          onClick={() => openEditModal(record)}
                          aria-label={`Edit attendance for ${name}`}
                          title="Edit attendance"
                        >
                          <Pencil size={16} />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modalOpen && (
        <div
          className="hr-attendance-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal()
          }}
        >
          <section
            className="hr-attendance-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="attendance-modal-title"
          >
            <div className="hr-attendance-modal-header">
              <div>
                <h2 id="attendance-modal-title">
                  {editingRecord ? 'Edit Attendance' : 'Add Attendance'}
                </h2>
                <p>
                  {editingRecord
                    ? 'Update this attendance record.'
                    : 'Create a daily attendance record for an employee.'}
                </p>
              </div>

              <button
                type="button"
                className="hr-attendance-modal-close"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close form"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {error && (
                <div className="hr-attendance-error" role="alert">{error}</div>
              )}

              <div className="hr-attendance-form-grid">
                <label>
                  Employee
                  <select
                    value={form.employee}
                    onChange={(event) => updateForm('employee', event.target.value)}
                    required={!editingRecord}
                    disabled={Boolean(editingRecord) || saving}
                  >
                    <option value="">Select employee</option>
                    {employees.map((employee) => (
                      <option key={employee.id} value={employee.id}>
                        {employeeName(employee)}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Date
                  <input
                    type="date"
                    value={form.date}
                    onChange={(event) => updateForm('date', event.target.value)}
                    required
                    disabled={saving}
                  />
                </label>

                <label>
                  Check In
                  <input
                    type="time"
                    value={form.check_in}
                    onChange={(event) => updateForm('check_in', event.target.value)}
                    disabled={saving}
                  />
                </label>

                <label>
                  Check Out
                  <input
                    type="time"
                    value={form.check_out}
                    onChange={(event) => updateForm('check_out', event.target.value)}
                    disabled={saving}
                  />
                </label>

                <label>
                  Status
                  <select
                    value={form.status}
                    onChange={(event) => updateForm('status', event.target.value as AttendanceStatus)}
                    required
                    disabled={saving}
                  >
                    {statusOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="hr-attendance-notes-field">
                  Notes
                  <textarea
                    value={form.notes}
                    onChange={(event) => updateForm('notes', event.target.value)}
                    maxLength={255}
                    rows={3}
                    placeholder="Optional attendance notes"
                    disabled={saving}
                  />
                </label>
              </div>

              <div className="hr-attendance-modal-actions">
                <button
                  type="button"
                  className="hr-attendance-secondary-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="hr-attendance-primary-button"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : editingRecord ? 'Save Changes' : 'Create Record'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  )
}
