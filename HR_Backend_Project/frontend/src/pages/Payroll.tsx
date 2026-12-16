
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Plus, Search, Pencil, X, Wallet, RefreshCw } from 'lucide-react'
import { api, errorMessage } from '../api'
import type { Employee } from '../types'
import './Payroll.css'

type PayrollStatus = 'DRAFT' | 'APPROVED' | 'PAID'

interface PayrollRecord {
  id: number
  employee: number
  employee_name?: string
  pay_period_start: string
  pay_period_end: string
  basic_salary: string | number
  allowances: string | number
  bonus: string | number
  deductions: string | number
  gross_pay: string | number
  net_pay: string | number
  status: PayrollStatus
  payment_date: string | null
  notes: string
  created_at?: string
  updated_at?: string
}

interface PayrollForm {
  employee: string
  pay_period_start: string
  pay_period_end: string
  basic_salary: string
  allowances: string
  bonus: string
  deductions: string
  status: PayrollStatus
  payment_date: string
  notes: string
}

type ApiList<T> = T[] | { results?: T[] }

const emptyForm: PayrollForm = {
  employee: '',
  pay_period_start: '',
  pay_period_end: '',
  basic_salary: '',
  allowances: '0',
  bonus: '0',
  deductions: '0',
  status: 'DRAFT',
  payment_date: '',
  notes: '',
}

function getList<T>(data: ApiList<T>): T[] {
  return Array.isArray(data) ? data : data.results ?? []
}

function money(value: string | number | null | undefined): string {
  const amount = Number(value ?? 0)
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0)
}

function getEmployeeLabel(employee: Employee): string {
  return `${employee.employee_id || `EMP-${employee.id}`} — ${employee.full_name}`
}

export default function PayrollPage() {
  const [records, setRecords] = useState<PayrollRecord[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [refreshKey, setRefreshKey] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<PayrollRecord | null>(null)
  const [form, setForm] = useState<PayrollForm>({ ...emptyForm })
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadData() {
      setLoading(true)
      setError('')

      try {
        const [payrollResponse, employeeResponse] = await Promise.all([
          api.get<ApiList<PayrollRecord>>('payroll/records/'),
          api.get<ApiList<Employee>>('employees/'),
        ])

        if (cancelled) return

        setRecords(getList(payrollResponse.data))
        setEmployees(getList(employeeResponse.data))
      } catch (err: unknown) {
        if (!cancelled) setError(errorMessage(err))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadData()
    return () => {
      cancelled = true
    }
  }, [refreshKey])

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase()

    return records.filter((record) => {
      const employeeName =
        record.employee_name ||
        employees.find((item) => item.id === record.employee)?.full_name ||
        ''

      const matchesSearch =
        !query ||
        employeeName.toLowerCase().includes(query) ||
        String(record.employee).includes(query) ||
        record.pay_period_start.includes(query) ||
        record.pay_period_end.includes(query)

      return matchesSearch &&
        (statusFilter === 'ALL' || record.status === statusFilter)
    })
  }, [records, employees, search, statusFilter])

  const totals = useMemo(() => ({
    gross: filteredRecords.reduce((sum, item) => sum + Number(item.gross_pay || 0), 0),
    net: filteredRecords.reduce((sum, item) => sum + Number(item.net_pay || 0), 0),
    paid: filteredRecords.filter((item) => item.status === 'PAID').length,
  }), [filteredRecords])

  const grossPreview =
    Number(form.basic_salary || 0) +
    Number(form.allowances || 0) +
    Number(form.bonus || 0)

  const netPreview = grossPreview - Number(form.deductions || 0)

  function updateForm<K extends keyof PayrollForm>(
    field: K,
    value: PayrollForm[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function startCreate() {
    setEditing(null)
    setForm({ ...emptyForm })
    setFormError('')
    setNotice('')
    setError('')
    setOpen(true)
  }

  function startEdit(record: PayrollRecord) {
    if (record.status === 'PAID') {
      setError('Paid payroll records cannot be edited.')
      return
    }

    setEditing(record)
    setForm({
      employee: String(record.employee),
      pay_period_start: record.pay_period_start,
      pay_period_end: record.pay_period_end,
      basic_salary: String(record.basic_salary),
      allowances: String(record.allowances),
      bonus: String(record.bonus),
      deductions: String(record.deductions),
      status: record.status,
      payment_date: record.payment_date || '',
      notes: record.notes || '',
    })
    setFormError('')
    setError('')
    setNotice('')
    setOpen(true)
  }

  function closeModal() {
    if (!busy) {
      setOpen(false)
      setFormError('')
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return

    setFormError('')
    setError('')
    setNotice('')

    const start = form.pay_period_start
    const end = form.pay_period_end
    const amountFields = [
      ['Basic salary', form.basic_salary],
      ['Allowances', form.allowances],
      ['Bonus', form.bonus],
      ['Deductions', form.deductions],
    ] as const

    if (start > end) {
      setFormError('Pay period end must be on or after its start.')
      return
    }

    for (const [label, raw] of amountFields) {
      const amount = Number(raw)
      if (raw.trim() === '' || !Number.isFinite(amount) || amount < 0) {
        setFormError(`${label} must be a valid, non-negative amount.`)
        return
      }
    }

    if (Number(form.deductions) > grossPreview) {
      setFormError('Deductions cannot exceed gross pay.')
      return
    }

    if (form.status === 'PAID' && !form.payment_date) {
      setFormError('Enter the payment date before marking payroll Paid.')
      return
    }

    const payload = {
      employee: Number(form.employee),
      pay_period_start: start,
      pay_period_end: end,
      basic_salary: form.basic_salary,
      allowances: form.allowances,
      bonus: form.bonus,
      deductions: form.deductions,
      status: form.status,
      payment_date: form.status === 'PAID' ? form.payment_date : null,
      notes: form.notes.trim(),
    }

    setBusy(true)

    try {
      if (editing) {
        await api.patch(`payroll/records/${editing.id}/`, payload)
        setNotice('Payroll record updated successfully.')
      } else {
        await api.post('payroll/records/', payload)
        setNotice('Payroll record created successfully.')
      }

      setOpen(false)
      setRefreshKey((value) => value + 1)
    } catch (err: unknown) {
      setFormError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function markPaid(record: PayrollRecord) {
    if (record.status === 'PAID') return

    const paymentDate = window.prompt(
      'Enter the payment date (YYYY-MM-DD):',
      new Date().toISOString().slice(0, 10),
    )

    if (!paymentDate) return

    if (!/^\d{4}-\d{2}-\d{2}$/.test(paymentDate)) {
      setError('Enter a valid payment date in YYYY-MM-DD format.')
      return
    }

    setError('')
    setNotice('')

    try {
      await api.patch(`payroll/records/${record.id}/`, {
        status: 'PAID',
        payment_date: paymentDate,
      })
      setNotice('Payroll marked as paid.')
      setRefreshKey((value) => value + 1)
    } catch (err: unknown) {
      setError(errorMessage(err))
    }
  }

  return (
    <div className="page-stack payroll-page">
      <header className="page-heading">
        <div>
          <div className="eyebrow">COMPENSATION</div>
          <h2>Payroll</h2>
          <p>Manage employee pay periods, salary, deductions, and payments.</p>
        </div>
        <button type="button" className="primary-button" onClick={startCreate}>
          <Plus size={18} /> Create payroll
        </button>
      </header>

      {error && <div className="alert error" role="alert">{error}</div>}
      {notice && <div className="alert success" role="status">{notice}</div>}

      <div className="payroll-summary">
        <section className="panel payroll-stat">
          <span>Records shown</span>
          <strong>{filteredRecords.length}</strong>
          <small>Payroll entries</small>
        </section>
        <section className="panel payroll-stat">
          <span>Gross pay total</span>
          <strong>{money(totals.gross)}</strong>
          <small>Before deductions</small>
        </section>
        <section className="panel payroll-stat">
          <span>Net pay total</span>
          <strong>{money(totals.net)}</strong>
          <small>After deductions</small>
        </section>
        <section className="panel payroll-stat">
          <span>Paid records</span>
          <strong>{totals.paid}</strong>
          <small>In the current view</small>
        </section>
      </div>

      <section className="panel payroll-panel">
        <div className="toolbar payroll-toolbar">
          <div className="search-box payroll-search">
            <Search size={18} />
            <input
              aria-label="Search payroll"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search employee or pay period..."
            />
          </div>

          <select
            aria-label="Filter payroll by status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="ALL">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="APPROVED">Approved</option>
            <option value="PAID">Paid</option>
          </select>

          <button
            type="button"
            className="secondary-button"
            onClick={() => setRefreshKey((value) => value + 1)}
            disabled={loading}
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        {loading ? (
          <div className="loading-panel">Loading payroll records...</div>
        ) : filteredRecords.length === 0 ? (
          <div className="empty-state">
            <Wallet size={30} />
            <strong>No payroll records found</strong>
            <span>Create a payroll record or adjust your search filters.</span>
            <button type="button" className="secondary-button" onClick={startCreate}>
              <Plus size={16} /> Create payroll
            </button>
          </div>
        ) : (
          <div className="table-wrap payroll-table-wrap">
            <table className="payroll-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Pay period</th>
                  <th>Gross pay</th>
                  <th>Deductions</th>
                  <th>Net pay</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => {
                  const employee = employees.find((item) => item.id === record.employee)
                  const label = record.employee_name || employee?.full_name || `Employee #${record.employee}`

                  return (
                    <tr key={record.id}>
                      <td>
                        <strong>{label}</strong>
                        <small className="payroll-subline">
                          {employee?.employee_id || `ID ${record.employee}`}
                        </small>
                      </td>
                      <td>
                        {record.pay_period_start}
                        <small className="payroll-subline">to {record.pay_period_end}</small>
                      </td>
                      <td>{money(record.gross_pay)}</td>
                      <td>{money(record.deductions)}</td>
                      <td><strong>{money(record.net_pay)}</strong></td>
                      <td>
                        <span className={`status-badge ${record.status.toLowerCase()}`}>
                          {record.status}
                        </span>
                      </td>
                      <td>
                        <div className="actions">
                          {record.status !== 'PAID' && (
                            <>
                              <button
                                type="button"
                                className="icon-button"
                                title="Edit payroll"
                                aria-label={`Edit payroll for ${label}`}
                                onClick={() => startEdit(record)}
                              >
                                <Pencil size={16} />
                              </button>
                              <button
                                type="button"
                                className="secondary-button payroll-paid-button"
                                onClick={() => void markPaid(record)}
                              >
                                Mark paid
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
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
            if (event.target === event.currentTarget) closeModal()
          }}
        >
          <section className="modal payroll-modal" role="dialog" aria-modal="true" aria-labelledby="payroll-modal-title">
            <div className="modal-header">
              <div>
                <h3 id="payroll-modal-title">{editing ? 'Edit payroll' : 'Create payroll'}</h3>
                <p>Enter the employee's pay-period details.</p>
              </div>
              <button type="button" className="icon-button" aria-label="Close" onClick={closeModal} disabled={busy}>
                <X size={20} />
              </button>
            </div>

            {formError && <div className="alert error" role="alert">{formError}</div>}

            <form className="form-grid payroll-form-grid" onSubmit={submit}>
              <div className="field">
                <label htmlFor="payroll-employee">Employee *</label>
                <select
                  id="payroll-employee"
                  required
                  value={form.employee}
                  onChange={(event) => updateForm('employee', event.target.value)}
                  disabled={busy}
                >
                  <option value="">Select employee</option>
                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {getEmployeeLabel(employee)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="payroll-start">Pay period start *</label>
                <input id="payroll-start" type="date" required value={form.pay_period_start} onChange={(event) => updateForm('pay_period_start', event.target.value)} disabled={busy} />
              </div>

              <div className="field">
                <label htmlFor="payroll-end">Pay period end *</label>
                <input id="payroll-end" type="date" required min={form.pay_period_start || undefined} value={form.pay_period_end} onChange={(event) => updateForm('pay_period_end', event.target.value)} disabled={busy} />
              </div>

              <div className="field">
                <label htmlFor="payroll-basic">Basic salary (PKR) *</label>
                <input id="payroll-basic" type="number" min="0" step="0.01" required value={form.basic_salary} onChange={(event) => updateForm('basic_salary', event.target.value)} disabled={busy} />
              </div>

              <div className="field">
                <label htmlFor="payroll-allowances">Allowances (PKR)</label>
                <input id="payroll-allowances" type="number" min="0" step="0.01" required value={form.allowances} onChange={(event) => updateForm('allowances', event.target.value)} disabled={busy} />
              </div>

              <div className="field">
                <label htmlFor="payroll-bonus">Bonus (PKR)</label>
                <input id="payroll-bonus" type="number" min="0" step="0.01" required value={form.bonus} onChange={(event) => updateForm('bonus', event.target.value)} disabled={busy} />
              </div>

              <div className="field">
                <label htmlFor="payroll-deductions">Deductions (PKR)</label>
                <input id="payroll-deductions" type="number" min="0" step="0.01" required value={form.deductions} onChange={(event) => updateForm('deductions', event.target.value)} disabled={busy} />
              </div>

              <div className="payroll-calculation">
                <div><span>Gross pay</span><strong>{money(grossPreview)}</strong></div>
                <div><span>Net pay</span><strong>{money(netPreview)}</strong></div>
              </div>

              <div className="field">
                <label htmlFor="payroll-status">Status</label>
                <select id="payroll-status" value={form.status} onChange={(event) => updateForm('status', event.target.value as PayrollStatus)} disabled={busy}>
                  <option value="DRAFT">Draft</option>
                  <option value="APPROVED">Approved</option>
                  <option value="PAID">Paid</option>
                </select>
              </div>

              <div className="field">
                <label htmlFor="payroll-payment-date">Payment date</label>
                <input id="payroll-payment-date" type="date" value={form.payment_date} onChange={(event) => updateForm('payment_date', event.target.value)} disabled={busy} />
              </div>

              <div className="field payroll-notes-field">
                <label htmlFor="payroll-notes">Notes</label>
                <textarea id="payroll-notes" rows={3} value={form.notes} onChange={(event) => updateForm('notes', event.target.value)} disabled={busy} />
              </div>

              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={closeModal} disabled={busy}>Cancel</button>
                <button type="submit" className="primary-button" disabled={busy}>
                  {busy ? 'Saving...' : editing ? 'Save changes' : 'Create payroll'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}
