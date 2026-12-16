
import { useEffect, useState, type FormEvent } from 'react'
import {
  Plus,
  Building2,
  Pencil,
  Trash2,
  X,
  Users,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  Search,
} from 'lucide-react'
import { api, errorMessage } from '../api'
import type { Department } from '../types'

export default function DepartmentsPage() {
  const [items, setItems] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Department | null>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [busy, setBusy] = useState(false)

  const [deleting, setDeleting] = useState<Department | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [search, setSearch] = useState('')

  async function load() {
    setLoading(true)
    setError('')

    try {
      const response = await api.get<any>('departments/')
      const data = response.data

      setItems(
        Array.isArray(data)
          ? data
          : Array.isArray(data?.results)
            ? data.results
            : [],
      )
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  function create() {
    setEditing(null)
    setName('')
    setDescription('')
    setError('')
    setNotice('')
    setOpen(true)
  }

  function edit(department: Department) {
    setEditing(department)
    setName(department.name ?? '')
    setDescription(department.description ?? '')
    setError('')
    setNotice('')
    setOpen(true)
  }

  function closeForm() {
    if (busy) return

    setOpen(false)
    setEditing(null)
    setName('')
    setDescription('')
    setError('')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedName = name.trim()

    if (!trimmedName) {
      setError('Please enter a department name.')
      return
    }

    setBusy(true)
    setError('')
    setNotice('')

    try {
      const payload = {
        name: trimmedName,
        description: description.trim(),
      }

      if (editing) {
        await api.patch(`departments/${editing.id}/`, payload)
      } else {
        await api.post('departments/', payload)
      }

      setOpen(false)
      setEditing(null)
      setName('')
      setDescription('')
      setNotice(
        editing
          ? 'Department updated successfully.'
          : 'Department created successfully.',
      )

      await load()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function removeDepartment() {
    if (!deleting || deleteBusy) return

    setDeleteBusy(true)
    setError('')
    setNotice('')

    try {
      await api.delete(`departments/${deleting.id}/`)

      setDeleting(null)
      setNotice('Department deleted successfully.')

      await load()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setDeleteBusy(false)
    }
  }

  const filteredItems = items.filter((department) => {
    const query = search.trim().toLowerCase()

    if (!query) return true

    return (
      department.name?.toLowerCase().includes(query) ||
      department.description?.toLowerCase().includes(query)
    )
  })

  const totalEmployees = items.reduce(
    (total, department) =>
      total + (Number(department.employee_count) || 0),
    0,
  )

  return (
    <div className="page-stack departments-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">ORGANIZATION</div>
          <h2>Departments</h2>
          <p>Organize employees into teams and manage department details.</p>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={create}
          disabled={loading}
        >
          <Plus size={18} />
          <span>Add department</span>
        </button>
      </div>

      {error && !open && (
        <div className="alert error" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button
            type="button"
            className="icon-button"
            onClick={() => setError('')}
            aria-label="Dismiss error"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {notice && (
        <div className="alert success" role="status">
          <CheckCircle2 size={18} />
          <span>{notice}</span>
          <button
            type="button"
            className="icon-button"
            onClick={() => setNotice('')}
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="stats-grid department-stats">
        <section className="stat-card">
          <div className="stat-icon">
            <Building2 size={21} />
          </div>
          <div>
            <span className="stat-label">Total departments</span>
            <strong className="stat-value">
              {loading ? '—' : items.length}
            </strong>
          </div>
        </section>

        <section className="stat-card">
          <div className="stat-icon">
            <Users size={21} />
          </div>
          <div>
            <span className="stat-label">Employees assigned</span>
            <strong className="stat-value">
              {loading ? '—' : totalEmployees}
            </strong>
          </div>
        </section>
      </div>

      <section className="panel departments-panel">
        <div className="panel-header departments-toolbar">
          <div>
            <h3>All departments</h3>
            <p>
              {loading
                ? 'Loading department information…'
                : `${filteredItems.length} ${
                    filteredItems.length === 1
                      ? 'department'
                      : 'departments'
                  } found`}
            </p>
          </div>

          <div className="search-field department-search">
            <Search size={17} />
            <input
              type="search"
              aria-label="Search departments"
              placeholder="Search departments..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {search && (
              <button
                type="button"
                className="icon-button"
                aria-label="Clear search"
                onClick={() => setSearch('')}
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="loading-panel" role="status">
            <LoaderCircle size={23} className="loading-spinner" />
            <span>Loading departments…</span>
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Building2 size={30} />
            </div>
            <h3>No departments yet</h3>
            <p>
              Create your first department to start organizing your employees.
            </p>
            <button
              type="button"
              className="primary-button"
              onClick={create}
            >
              <Plus size={17} />
              Add department
            </button>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Search size={28} />
            </div>
            <h3>No matching departments</h3>
            <p>Try another search term.</p>
            <button
              type="button"
              className="secondary-button"
              onClick={() => setSearch('')}
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="department-grid">
            {filteredItems.map((department) => (
              <article
                className="panel department-card"
                key={department.id}
              >
                <div className="department-card-main">
                  <div className="department-symbol">
                    <Building2 size={23} />
                  </div>

                  <div className="department-info">
                    <h3>{department.name}</h3>
                    <p>
                      {department.description?.trim() ||
                        'No description provided.'}
                    </p>

                    <span className="department-employee-count">
                      <Users size={15} />
                      {Number(department.employee_count) || 0}{' '}
                      {(Number(department.employee_count) || 0) === 1
                        ? 'employee'
                        : 'employees'}
                    </span>
                  </div>
                </div>

                <div className="department-card-footer">
                  <span className="department-status">
                    <span className="status-dot" />
                    Department
                  </span>

                  <div
                    className="actions table-actions"
                    aria-label={`Actions for ${department.name}`}
                  >
                    <button
                      type="button"
                      className="icon-button department-edit-button"
                      onClick={() => edit(department)}
                      aria-label={`Edit ${department.name}`}
                      title="Edit department"
                    >
                      <Pencil size={16} />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      className="icon-button danger-icon department-delete-button"
                      onClick={() => {
                        setError('')
                        setDeleting(department)
                      }}
                      aria-label={`Delete ${department.name}`}
                      title="Delete department"
                    >
                      <Trash2 size={16} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {open && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !busy
            ) {
              closeForm()
            }
          }}
        >
          <section
            className="modal compact-modal department-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="department-modal-title"
          >
            <div className="modal-header">
              <div>
                <div className="eyebrow">
                  {editing ? 'UPDATE DETAILS' : 'NEW DEPARTMENT'}
                </div>
                <h3 id="department-modal-title">
                  {editing ? 'Edit department' : 'Add department'}
                </h3>
                <p>
                  {editing
                    ? 'Update the department information below.'
                    : 'Enter the details for your new department.'}
                </p>
              </div>

              <button
                type="button"
                className="icon-button"
                onClick={closeForm}
                disabled={busy}
                aria-label="Close dialog"
              >
                <X size={19} />
              </button>
            </div>

            {error && (
              <div className="alert error" role="alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <form
              className="form-grid one-column department-form"
              onSubmit={submit}
            >
              <div className="field">
                <label htmlFor="dept-name">Department name *</label>
                <input
                  id="dept-name"
                  name="name"
                  required
                  autoFocus
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={100}
                  placeholder="e.g. Engineering"
                  disabled={busy}
                />
                <span className="field-hint">
                  Choose a clear, recognizable team name.
                </span>
              </div>

              <div className="field">
                <label htmlFor="dept-description">Description</label>
                <textarea
                  id="dept-description"
                  name="description"
                  value={description}
                  onChange={(event) =>
                    setDescription(event.target.value)
                  }
                  rows={4}
                  maxLength={500}
                  placeholder="Describe the responsibilities of this department."
                  disabled={busy}
                />
                <span className="field-hint">
                  {description.length}/500 characters
                </span>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeForm}
                  disabled={busy}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={busy || !name.trim()}
                >
                  {busy ? (
                    <>
                      <LoaderCircle
                        size={17}
                        className="loading-spinner"
                      />
                      Saving…
                    </>
                  ) : (
                    <>
                      {editing ? (
                        <CheckCircle2 size={17} />
                      ) : (
                        <Plus size={17} />
                      )}
                      {editing ? 'Save changes' : 'Create department'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {deleting && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !deleteBusy
            ) {
              setDeleting(null)
            }
          }}
        >
          <section
            className="modal compact-modal delete-confirm-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-department-title"
            aria-describedby="delete-department-description"
          >
            <div className="delete-confirm-content">
              <div className="delete-confirm-icon">
                <Trash2 size={24} />
              </div>

              <h3 id="delete-department-title">
                Delete department?
              </h3>

              <p id="delete-department-description">
                Are you sure you want to delete{' '}
                <strong>{deleting.name}</strong>? This action cannot be
                undone. If employees are assigned to this department,
                the server may prevent deletion.
              </p>
            </div>

            {error && (
              <div className="alert error" role="alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setDeleting(null)}
                disabled={deleteBusy}
              >
                Cancel
              </button>

              <button
                type="button"
                className="danger-button"
                onClick={() => void removeDepartment()}
                disabled={deleteBusy}
              >
                {deleteBusy ? (
                  <>
                    <LoaderCircle
                      size={17}
                      className="loading-spinner"
                    />
                    Deleting…
                  </>
                ) : (
                  <>
                    <Trash2 size={17} />
                    Delete department
                  </>
                )}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
