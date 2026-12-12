
import { useEffect, useState, type FormEvent } from 'react'
import {
  Plus,
  Search,
  Pencil,
  UserRound,
  X,
  UserMinus,
} from 'lucide-react'
import { api, errorMessage } from '../api'
import type { Department, Employee } from '../types'

type EmployeeStatus = 'ACTIVE' | 'INACTIVE'

interface EmployeeForm {
  employee_id: string
  full_name: string
  email: string
  phone: string
  department: string
  job_title: string
  hire_date: string
  monthly_salary: string
  status: EmployeeStatus
}

type ApiList<T> = T[] | { results?: T[] }

const emptyForm: EmployeeForm = {
  employee_id: '',
  full_name: '',
  email: '',
  phone: '',
  department: '',
  job_title: '',
  hire_date: '',
  monthly_salary: '',
  status: 'ACTIVE',
}

function getList<T>(data: ApiList<T>): T[] {
  return Array.isArray(data) ? data : data.results ?? []
}

/**
 * Builds the correct image URL for a Django media file.
 * Handles absolute URLs and relative media paths.
 */
function getProfilePictureUrl(
  path: string | null | undefined,
): string | null {
  if (!path) return null

  if (/^https?:\/\//i.test(path)) {
    return path
  }

  const baseURL = String(
    api.defaults.baseURL || 'http://127.0.0.1:8000/api',
  )

  const serverURL = baseURL
    .replace(/\/api\/?$/, '')
    .replace(/\/$/, '')

  return `${serverURL}/${path.replace(/^\//, '')}`
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [search, setSearch] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Employee | null>(null)
  const [form, setForm] = useState<EmployeeForm>({ ...emptyForm })
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    let cancelled = false

    const timer = window.setTimeout(async () => {
      setLoading(true)
      setError('')

      try {
        const [employeeResponse, departmentResponse] =
          await Promise.all([
            api.get<ApiList<Employee>>('employees/', {
              params: { search: search.trim() },
            }),
            api.get<ApiList<Department>>('departments/'),
          ])

        if (cancelled) return

        setEmployees(getList(employeeResponse.data))
        setDepartments(getList(departmentResponse.data))
      } catch (err: unknown) {
        if (!cancelled) {
          setError(errorMessage(err))
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }, 250)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [search, refreshKey])

  function startCreate() {
    setEditing(null)
    setForm({ ...emptyForm })
    setFormError('')
    setError('')
    setNotice('')
    setOpen(true)
  }

  function startEdit(employee: Employee) {
    setEditing(employee)

    setForm({
      employee_id: employee.employee_id ?? '',
      full_name: employee.full_name ?? '',
      email: employee.email ?? '',
      phone: employee.phone ?? '',
      department: employee.department
        ? String(employee.department)
        : '',
      job_title: employee.job_title ?? '',
      hire_date: employee.hire_date ?? '',
      monthly_salary:
        employee.monthly_salary == null
          ? ''
          : String(employee.monthly_salary),
      status: employee.status,
    })

    setFormError('')
    setError('')
    setNotice('')
    setOpen(true)
  }

  function closeModal() {
    if (busy) return

    setOpen(false)
    setFormError('')
  }

  function updateForm<K extends keyof EmployeeForm>(
    field: K,
    value: EmployeeForm[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (busy) return

    setBusy(true)
    setFormError('')
    setError('')
    setNotice('')

    const salary =
      form.monthly_salary.trim() === ''
        ? null
        : Number(form.monthly_salary)

    if (
      salary !== null &&
      (!Number.isFinite(salary) || salary < 0)
    ) {
      setFormError('Enter a valid, non-negative monthly salary.')
      setBusy(false)
      return
    }

    const payload = {
      employee_id: form.employee_id.trim(),
      full_name: form.full_name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      department: form.department
        ? Number(form.department)
        : null,
      job_title: form.job_title.trim(),
      hire_date: form.hire_date,
      monthly_salary: salary,
      status: form.status,
    }

    try {
      if (editing) {
        await api.patch(`employees/${editing.id}/`, payload)
      } else {
        await api.post('employees/', payload)
      }

      setOpen(false)
      setNotice(
        editing
          ? 'Employee updated successfully.'
          : 'Employee added successfully.',
      )
      setRefreshKey((current) => current + 1)
    } catch (err: unknown) {
      setFormError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function deactivate(employee: Employee) {
    if (busy) return

    const confirmed = window.confirm(
      `Mark ${employee.full_name} as inactive? Their employee record will be kept.`,
    )

    if (!confirmed) return

    setError('')
    setNotice('')

    try {
      await api.patch(`employees/${employee.id}/`, {
        status: 'INACTIVE',
      })

      setNotice(
        `${employee.full_name} has been marked inactive.`,
      )
      setRefreshKey((current) => current + 1)
    } catch (err: unknown) {
      setError(errorMessage(err))
    }
  }

  return (
    <div className="page-stack employees-page">
      <div className="page-heading employees-heading">
        <div>
          <div className="eyebrow">PEOPLE DIRECTORY</div>
          <h2>Employees</h2>
          <p>Manage employee records and team assignments.</p>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={startCreate}
        >
          <Plus size={18} />
          Add employee
        </button>
      </div>

      {error && (
        <div className="alert error" role="alert">
          {error}
        </div>
      )}

      {notice && (
        <div className="alert success" role="status">
          {notice}
        </div>
      )}

      <section className="panel employees-panel">
        <div className="toolbar employees-toolbar">
          <div className="search-box employees-search-box">
            <Search
              size={19}
              className="employees-search-icon"
            />

            <input
              type="search"
              aria-label="Search employees"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, ID, email or job title..."
              autoComplete="off"
            />

            {search && (
              <button
                type="button"
                className="employees-clear-search"
                aria-label="Clear search"
                title="Clear search"
                onClick={() => setSearch('')}
              >
                <X size={17} />
              </button>
            )}
          </div>

          <span
            className="muted employees-results-count"
            aria-live="polite"
          >
            {loading ? 'Loading...' : `${employees.length} employees`}
          </span>
        </div>

        {loading ? (
          <div className="loading-panel">
            Loading employees...
          </div>
        ) : employees.length === 0 ? (
          <div className="empty-state">
            <UserRound size={30} />

            <strong>
              {search.trim()
                ? 'No matching employees'
                : 'No employees yet'}
            </strong>

            <span>
              {search.trim()
                ? 'Try a different name, ID, email or job title.'
                : 'Add your first employee to start building your directory.'}
            </span>

            {search.trim() ? (
              <button
                type="button"
                className="secondary-button"
                onClick={() => setSearch('')}
              >
                Clear search
              </button>
            ) : (
              <button
                type="button"
                className="secondary-button"
                onClick={startCreate}
              >
                <Plus size={16} />
                Add employee
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrap employees-table-wrap">
            <table className="employees-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Job title</th>
                  <th>Hire date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {employees.map((employee) => (
                  <tr key={employee.id}>
                    <td>
                      <div className="person-cell">
                        <div className="person-avatar">
                          {employee.profile_picture ? (
                            <img
                              src={getProfilePictureUrl(
                                employee.profile_picture,
                              ) ?? undefined}
                              alt={`${employee.full_name}'s profile`}
                              onError={(event) => {
                                event.currentTarget.style.display =
                                  'none'
                              }}
                            />
                          ) : (
                            (employee.full_name || '?')
                              .slice(0, 1)
                              .toUpperCase()
                          )}
                        </div>

                        <div className="employees-person-details">
                          <strong>{employee.full_name}</strong>
                          <small>
                            {employee.employee_id || 'No employee ID'}
                            {' · '}
                            {employee.email || 'No email'}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>
                      {employee.department_name || 'Unassigned'}
                    </td>

                    <td>{employee.job_title || '—'}</td>
                    <td>{employee.hire_date || '—'}</td>

                    <td>
                      <span
                        className={`status-badge ${employee.status.toLowerCase()}`}
                      >
                        {employee.status === 'ACTIVE'
                          ? 'Active'
                          : 'Inactive'}
                      </span>
                    </td>

                    <td>
                      <div className="actions">
                        <button
                          type="button"
                          className="icon-button"
                          aria-label={`Edit ${employee.full_name}`}
                          title="Edit employee"
                          onClick={() => startEdit(employee)}
                        >
                          <Pencil size={16} />
                        </button>

                        {employee.status === 'ACTIVE' && (
                          <button
                            type="button"
                            className="icon-button danger-icon"
                            aria-label={`Deactivate ${employee.full_name}`}
                            title="Mark employee inactive"
                            onClick={() =>
                              void deactivate(employee)
                            }
                          >
                            <UserMinus size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {open && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal()
            }
          }}
        >
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="employee-modal-title"
          >
            <div className="modal-header">
              <div>
                <h3 id="employee-modal-title">
                  {editing ? 'Edit employee' : 'Add employee'}
                </h3>
                <p>Enter the employee's HR information.</p>
              </div>

              <button
                type="button"
                className="icon-button"
                onClick={closeModal}
                aria-label="Close"
                disabled={busy}
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div className="alert error" role="alert">
                {formError}
              </div>
            )}

            <form className="form-grid" onSubmit={submit}>
              <div className="field">
                <label htmlFor="employee_id">
                  Employee ID *
                </label>
                <input
                  id="employee_id"
                  required
                  value={form.employee_id}
                  onChange={(event) =>
                    updateForm('employee_id', event.target.value)
                  }
                  placeholder="e.g. EMP-1007"
                  disabled={busy}
                />
              </div>

              <div className="field">
                <label htmlFor="full_name">Full name *</label>
                <input
                  id="full_name"
                  required
                  value={form.full_name}
                  onChange={(event) =>
                    updateForm('full_name', event.target.value)
                  }
                  placeholder="Employee full name"
                  disabled={busy}
                />
              </div>

              <div className="field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(event) =>
                    updateForm('email', event.target.value)
                  }
                  placeholder="name@company.com"
                  disabled={busy}
                />
              </div>

              <div className="field">
                <label htmlFor="phone">Phone</label>
                <input
                  id="phone"
                  value={form.phone}
                  onChange={(event) =>
                    updateForm('phone', event.target.value)
                  }
                  placeholder="+92..."
                  disabled={busy}
                />
              </div>

              <div className="field">
                <label htmlFor="department">Department</label>
                <select
                  id="department"
                  value={form.department}
                  onChange={(event) =>
                    updateForm('department', event.target.value)
                  }
                  disabled={busy}
                >
                  <option value="">Unassigned</option>

                  {departments.map((department) => (
                    <option
                      value={department.id}
                      key={department.id}
                    >
                      {department.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="job_title">Job title</label>
                <input
                  id="job_title"
                  value={form.job_title}
                  onChange={(event) =>
                    updateForm('job_title', event.target.value)
                  }
                  placeholder="e.g. Software Engineer"
                  disabled={busy}
                />
              </div>

              <div className="field">
                <label htmlFor="hire_date">Hire date *</label>
                <input
                  id="hire_date"
                  type="date"
                  required
                  value={form.hire_date}
                  onChange={(event) =>
                    updateForm('hire_date', event.target.value)
                  }
                  disabled={busy}
                />
              </div>

              <div className="field">
                <label htmlFor="monthly_salary">
                  Monthly salary (PKR)
                </label>
                <input
                  id="monthly_salary"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.monthly_salary}
                  onChange={(event) =>
                    updateForm('monthly_salary', event.target.value)
                  }
                  placeholder="e.g. 120000"
                  disabled={busy}
                />
              </div>

              <div className="field">
                <label htmlFor="status">Status</label>
                <select
                  id="status"
                  value={form.status}
                  onChange={(event) =>
                    updateForm(
                      'status',
                      event.target.value as EmployeeStatus,
                    )
                  }
                  disabled={busy}
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeModal}
                  disabled={busy}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={busy}
                >
                  {busy
                    ? 'Saving...'
                    : editing
                      ? 'Save changes'
                      : 'Create employee'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}
