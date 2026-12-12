import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  BriefcaseBusiness,
  Users,
  Plus,
  Search,
  RefreshCw,
  X,
  CalendarDays,
} from 'lucide-react'
import { api, errorMessage } from '../api'
import './Recruitment.css'

type JobStatus = 'DRAFT' | 'OPEN' | 'CLOSED'
type ApplicationStage =
  | 'APPLIED'
  | 'SCREENING'
  | 'INTERVIEW'
  | 'OFFERED'
  | 'HIRED'
  | 'REJECTED'

interface JobOpening {
  id: number
  title: string
  department: string
  description: string
  requirements: string
  employment_type: string
  salary_min: string | number | null
  salary_max: string | number | null
  vacancies: number
  status: JobStatus
  closing_date: string | null
  created_at?: string
}

interface CandidateApplication {
  id: number
  job: number
  job_title?: string
  full_name: string
  email: string
  phone: string
  resume?: string | null
  cover_letter: string
  stage: ApplicationStage
  interview_date: string | null
  hired_employee: number | null
  created_at?: string
}

interface EmployeeOption {
  id: number
  full_name: string
  employee_id?: string
}

function getList<T>(data: T[] | { results?: T[] }): T[] {
  return Array.isArray(data) ? data : data.results ?? []
}

const jobStatusOptions = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'OPEN', label: 'Open' },
  { value: 'CLOSED', label: 'Closed' },
]

const stageOptions = [
  { value: 'APPLIED', label: 'Applied' },
  { value: 'SCREENING', label: 'Screening' },
  { value: 'INTERVIEW', label: 'Interview' },
  { value: 'OFFERED', label: 'Offered' },
  { value: 'HIRED', label: 'Hired' },
  { value: 'REJECTED', label: 'Rejected' },
]

const initialJob = {
  title: '',
  department: '',
  description: '',
  requirements: '',
  employment_type: 'FULL_TIME',
  salary_min: '',
  salary_max: '',
  vacancies: '1',
  status: 'OPEN' as JobStatus,
  closing_date: '',
}

const initialApplication = {
  job: '',
  full_name: '',
  email: '',
  phone: '',
  cover_letter: '',
}

function formatDate(value?: string | null) {
  if (!value) return '—'
  const date = new Date(`${value.slice(0, 10)}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
}

function formatSalary(value?: string | number | null) {
  if (value === null || value === undefined || value === '') return null
  return `Rs ${Number(value).toLocaleString()}`
}

export default function RecruitmentPage() {
  const [jobs, setJobs] = useState<JobOpening[]>([])
  const [applications, setApplications] = useState<CandidateApplication[]>([])
  const [employees, setEmployees] = useState<EmployeeOption[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [search, setSearch] = useState('')
  const [jobFilter, setJobFilter] = useState('ALL')
  const [stageFilter, setStageFilter] = useState('ALL')
  const [activeTab, setActiveTab] = useState<'jobs' | 'applications'>('jobs')
  const [modal, setModal] = useState<'job' | 'application' | null>(null)
  const [jobForm, setJobForm] = useState(initialJob)
  const [applicationForm, setApplicationForm] = useState(initialApplication)
  const [resume, setResume] = useState<File | null>(null)
  const [stageChanges, setStageChanges] = useState<Record<number, string>>({})
  const [employeeChanges, setEmployeeChanges] = useState<Record<number, string>>({})
  const [savingStage, setSavingStage] = useState<number | null>(null)

  async function loadData() {
    setLoading(true)
    setError('')
    try {
      const [jobsResponse, applicationsResponse, employeesResponse] =
        await Promise.all([
          api.get('recruitment/jobs/'),
          api.get('recruitment/applications/'),
          api.get('employees/'),
        ])

      setJobs(getList<JobOpening>(jobsResponse.data))
      setApplications(getList<CandidateApplication>(applicationsResponse.data))
      setEmployees(getList<EmployeeOption>(employeesResponse.data))
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  const filteredJobs = useMemo(() => {
    const query = search.trim().toLowerCase()
    return jobs.filter((job) => {
      const matchesSearch =
        !query ||
        [job.title, job.department, job.employment_type]
          .some((value) => value?.toLowerCase().includes(query))
      const matchesStatus = jobFilter === 'ALL' || job.status === jobFilter
      return matchesSearch && matchesStatus
    })
  }, [jobs, search, jobFilter])

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase()
    return applications.filter((application) => {
      const matchesSearch =
        !query ||
        [
          application.full_name,
          application.email,
          application.phone,
          application.job_title,
          jobs.find((job) => job.id === application.job)?.title,
        ].some((value) => value?.toLowerCase().includes(query))
      const matchesStage =
        stageFilter === 'ALL' || application.stage === stageFilter
      return matchesSearch && matchesStage
    })
  }, [applications, search, stageFilter, jobs])

  const openJobs = jobs.filter((job) => job.status === 'OPEN').length
  const totalCandidates = applications.length
  const interviews = applications.filter(
    (application) => application.stage === 'INTERVIEW',
  ).length
  const hired = applications.filter(
    (application) => application.stage === 'HIRED',
  ).length

  async function createJob(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    const payload = {
      ...jobForm,
      salary_min: jobForm.salary_min || null,
      salary_max: jobForm.salary_max || null,
      vacancies: Number(jobForm.vacancies),
      closing_date: jobForm.closing_date || null,
    }

    try {
      await api.post('recruitment/jobs/', payload)
      setModal(null)
      setJobForm(initialJob)
      setSuccess('Job opening created successfully.')
      await loadData()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  async function createApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const payload = new FormData()
      payload.append('job', applicationForm.job)
      payload.append('full_name', applicationForm.full_name.trim())
      payload.append('email', applicationForm.email.trim())
      payload.append('phone', applicationForm.phone.trim())
      payload.append('cover_letter', applicationForm.cover_letter)
      if (resume) payload.append('resume', resume)

      await api.post('recruitment/applications/', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      setModal(null)
      setApplicationForm(initialApplication)
      setResume(null)
      setSuccess('Candidate application added successfully.')
      setActiveTab('applications')
      await loadData()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  async function updateApplication(application: CandidateApplication) {
    const stage = stageChanges[application.id] || application.stage
    const employeeValue = employeeChanges[application.id]
    const payload: Record<string, string | number | null> = { stage }

    if (stage === 'HIRED') {
      const employeeId = employeeValue || application.hired_employee
      if (!employeeId) {
        setError(
          `Select an employee to link to ${application.full_name} before marking them as hired.`,
        )
        return
      }
      payload.hired_employee = Number(employeeId)
    } else {
      payload.hired_employee = null
    }

    setSavingStage(application.id)
    setError('')
    setSuccess('')

    try {
      await api.patch(`recruitment/applications/${application.id}/`, payload)
      setSuccess(`Application updated for ${application.full_name}.`)
      await loadData()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSavingStage(null)
    }
  }

  function showJobModal() {
    setError('')
    setSuccess('')
    setJobForm(initialJob)
    setModal('job')
  }

  function showApplicationModal() {
    setError('')
    setSuccess('')
    setApplicationForm(initialApplication)
    setResume(null)
    setModal('application')
  }

  return (
    <div className="page-stack recruitment-page">
      <div className="page-heading recruitment-heading">
        <div>
          <span className="eyebrow">PEOPLE MANAGEMENT</span>
          <h1>Recruitment</h1>
          <p className="muted">
            Manage job openings, candidates, and hiring progress.
          </p>
        </div>
        <div className="recruitment-heading-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={() => void loadData()}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? 'recruitment-spin' : ''} />
            Refresh
          </button>
          <button type="button" className="primary-button" onClick={showJobModal}>
            <Plus size={17} />
            Add Job Opening
          </button>
        </div>
      </div>

      {error && (
        <div className="alert error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setError('')} aria-label="Dismiss error">
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="alert success" role="status">
          <span>{success}</span>
          <button type="button" onClick={() => setSuccess('')} aria-label="Dismiss message">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="recruitment-summary">
        <div className="panel recruitment-stat">
          <span className="recruitment-stat-icon jobs-icon">
            <BriefcaseBusiness size={20} />
          </span>
          <span className="recruitment-stat-label">Total Job Openings</span>
          <strong>{jobs.length}</strong>
          <small>{openJobs} currently open</small>
        </div>
        <div className="panel recruitment-stat">
          <span className="recruitment-stat-icon candidates-icon">
            <Users size={20} />
          </span>
          <span className="recruitment-stat-label">Total Candidates</span>
          <strong>{totalCandidates}</strong>
          <small>Applications received</small>
        </div>
        <div className="panel recruitment-stat">
          <span className="recruitment-stat-icon interviews-icon">
            <CalendarDays size={20} />
          </span>
          <span className="recruitment-stat-label">Interviews</span>
          <strong>{interviews}</strong>
          <small>In interview stage</small>
        </div>
        <div className="panel recruitment-stat">
          <span className="recruitment-stat-icon hired-icon">
            <Users size={20} />
          </span>
          <span className="recruitment-stat-label">Hired</span>
          <strong>{hired}</strong>
          <small>Successful candidates</small>
        </div>
      </div>

      <div className="recruitment-tabs" role="tablist" aria-label="Recruitment sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'jobs'}
          className={activeTab === 'jobs' ? 'active' : ''}
          onClick={() => {
            setActiveTab('jobs')
            setSearch('')
          }}
        >
          <BriefcaseBusiness size={17} />
          Job Openings
          <span>{jobs.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'applications'}
          className={activeTab === 'applications' ? 'active' : ''}
          onClick={() => {
            setActiveTab('applications')
            setSearch('')
          }}
        >
          <Users size={17} />
          Applications
          <span>{applications.length}</span>
        </button>
      </div>

      <section className="panel recruitment-panel">
        <div className="recruitment-toolbar">
          <label className="search-box recruitment-search">
            <Search size={18} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={
                activeTab === 'jobs'
                  ? 'Search jobs or departments...'
                  : 'Search candidates...'
              }
            />
          </label>

          {activeTab === 'jobs' ? (
            <select
              aria-label="Filter jobs by status"
              value={jobFilter}
              onChange={(event) => setJobFilter(event.target.value)}
            >
              <option value="ALL">All statuses</option>
              {jobStatusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          ) : (
            <>
              <select
                aria-label="Filter applications by stage"
                value={stageFilter}
                onChange={(event) => setStageFilter(event.target.value)}
              >
                <option value="ALL">All stages</option>
                {stageOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="primary-button"
                onClick={showApplicationModal}
                disabled={jobs.length === 0}
              >
                <Plus size={16} />
                Add Candidate
              </button>
            </>
          )}
        </div>

        {loading ? (
          <div className="loading-panel">Loading recruitment data...</div>
        ) : activeTab === 'jobs' ? (
          <div className="recruitment-table-wrap">
            <table className="recruitment-table">
              <thead>
                <tr>
                  <th>Job Opening</th>
                  <th>Employment Type</th>
                  <th>Salary Range</th>
                  <th>Vacancies</th>
                  <th>Closing Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredJobs.map((job) => {
                  const min = formatSalary(job.salary_min)
                  const max = formatSalary(job.salary_max)
                  return (
                    <tr key={job.id}>
                      <td>
                        <div className="recruitment-job-name">{job.title}</div>
                        <span className="recruitment-subline">
                          {job.department || 'No department specified'}
                        </span>
                      </td>
                      <td>{job.employment_type.replaceAll('_', ' ')}</td>
                      <td>
                        {min || max
                          ? `${min || 'Not specified'} – ${max || 'Not specified'}`
                          : 'Not specified'}
                      </td>
                      <td>{job.vacancies}</td>
                      <td>{formatDate(job.closing_date)}</td>
                      <td>
                        <span className={`recruitment-badge ${job.status.toLowerCase()}`}>
                          {job.status}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {filteredJobs.length === 0 && (
              <div className="recruitment-empty">
                <BriefcaseBusiness size={38} />
                <h3>No job openings found</h3>
                <p>Create a job opening or adjust your search filters.</p>
                <button type="button" className="primary-button" onClick={showJobModal}>
                  <Plus size={16} />
                  Add Job Opening
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="recruitment-table-wrap">
            <table className="recruitment-table">
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Job Applied For</th>
                  <th>Applied On</th>
                  <th>Interview Date</th>
                  <th>Stage</th>
                  <th>Update</th>
                </tr>
              </thead>
              <tbody>
                {filteredApplications.map((application) => {
                  const currentStage =
                    stageChanges[application.id] || application.stage
                  return (
                    <tr key={application.id}>
                      <td>
                        <div className="recruitment-job-name">
                          {application.full_name}
                        </div>
                        <span className="recruitment-subline">
                          {application.email}
                        </span>
                        <span className="recruitment-subline">
                          {application.phone || 'No phone provided'}
                        </span>
                        {application.resume && (
                          <a
                            className="recruitment-resume-link"
                            href={
                              application.resume.startsWith('http')
                                ? application.resume
                                : `${api.defaults.baseURL?.replace(/\/$/, '')}${application.resume.startsWith('/') ? '' : '/'}${application.resume}`
                            }
                            target="_blank"
                            rel="noreferrer"
                          >
                            View resume
                          </a>
                        )}
                      </td>
                      <td>
                        {application.job_title ||
                          jobs.find((job) => job.id === application.job)?.title ||
                          `Job #${application.job}`}
                      </td>
                      <td>{formatDate(application.created_at)}</td>
                      <td>{formatDate(application.interview_date)}</td>
                      <td>
                        <span
                          className={`recruitment-badge ${application.stage.toLowerCase()}`}
                        >
                          {application.stage}
                        </span>
                      </td>
                      <td>
                        <div className="recruitment-stage-editor">
                          <select
                            aria-label={`Stage for ${application.full_name}`}
                            value={currentStage}
                            onChange={(event) =>
                              setStageChanges((previous) => ({
                                ...previous,
                                [application.id]: event.target.value,
                              }))
                            }
                          >
                            {stageOptions.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                          {currentStage === 'HIRED' && (
                            <select
                              aria-label={`Employee record for ${application.full_name}`}
                              value={
                                employeeChanges[application.id] ||
                                String(application.hired_employee || '')
                              }
                              onChange={(event) =>
                                setEmployeeChanges((previous) => ({
                                  ...previous,
                                  [application.id]: event.target.value,
                                }))
                              }
                            >
                              <option value="">Select employee</option>
                              {employees.map((employee) => (
                                <option key={employee.id} value={employee.id}>
                                  {employee.full_name}
                                  {employee.employee_id
                                    ? ` (${employee.employee_id})`
                                    : ''}
                                </option>
                              ))}
                            </select>
                          )}
                          <button
                            type="button"
                            className="secondary-button recruitment-save-stage"
                            disabled={
                              savingStage === application.id ||
                              (currentStage === application.stage &&
                                !employeeChanges[application.id])
                            }
                            onClick={() => void updateApplication(application)}
                          >
                            {savingStage === application.id ? 'Saving...' : 'Save'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {filteredApplications.length === 0 && (
              <div className="recruitment-empty">
                <Users size={38} />
                <h3>No candidate applications found</h3>
                <p>Add a candidate or adjust your search filters.</p>
                <button
                  type="button"
                  className="primary-button"
                  disabled={jobs.length === 0}
                  onClick={showApplicationModal}
                >
                  <Plus size={16} />
                  Add Candidate
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {modal === 'job' && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setModal(null)
          }}
        >
          <section
            className="modal recruitment-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="recruitment-job-modal-title"
          >
            <div className="modal-header">
              <div>
                <h2 id="recruitment-job-modal-title">Create Job Opening</h2>
                <p className="muted">Enter the details for this vacancy.</p>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setModal(null)}
                aria-label="Close form"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={createJob}>
              <div className="form-grid recruitment-form-grid">
                <label className="field">
                  <span>Job Title *</span>
                  <input
                    required
                    value={jobForm.title}
                    onChange={(event) =>
                      setJobForm({ ...jobForm, title: event.target.value })
                    }
                    placeholder="e.g. HR Officer"
                  />
                </label>
                <label className="field">
                  <span>Department *</span>
                  <input
                    required
                    value={jobForm.department}
                    onChange={(event) =>
                      setJobForm({ ...jobForm, department: event.target.value })
                    }
                    placeholder="e.g. Human Resources"
                  />
                </label>
                <label className="field">
                  <span>Employment Type *</span>
                  <select
                    required
                    value={jobForm.employment_type}
                    onChange={(event) =>
                      setJobForm({
                        ...jobForm,
                        employment_type: event.target.value,
                      })
                    }
                  >
                    <option value="FULL_TIME">Full Time</option>
                    <option value="PART_TIME">Part Time</option>
                    <option value="CONTRACT">Contract</option>
                    <option value="INTERNSHIP">Internship</option>
                    <option value="TEMPORARY">Temporary</option>
                  </select>
                </label>
                <label className="field">
                  <span>Status *</span>
                  <select
                    value={jobForm.status}
                    onChange={(event) =>
                      setJobForm({
                        ...jobForm,
                        status: event.target.value as JobStatus,
                      })
                    }
                  >
                    {jobStatusOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Minimum Salary (Rs)</span>
                  <input
                    type="number"
                    min="0"
                    value={jobForm.salary_min}
                    onChange={(event) =>
                      setJobForm({ ...jobForm, salary_min: event.target.value })
                    }
                    placeholder="e.g. 50000"
                  />
                </label>
                <label className="field">
                  <span>Maximum Salary (Rs)</span>
                  <input
                    type="number"
                    min="0"
                    value={jobForm.salary_max}
                    onChange={(event) =>
                      setJobForm({ ...jobForm, salary_max: event.target.value })
                    }
                    placeholder="e.g. 80000"
                  />
                </label>
                <label className="field">
                  <span>Number of Vacancies *</span>
                  <input
                    type="number"
                    min="1"
                    required
                    value={jobForm.vacancies}
                    onChange={(event) =>
                      setJobForm({ ...jobForm, vacancies: event.target.value })
                    }
                  />
                </label>
                <label className="field">
                  <span>Closing Date</span>
                  <input
                    type="date"
                    value={jobForm.closing_date}
                    onChange={(event) =>
                      setJobForm({ ...jobForm, closing_date: event.target.value })
                    }
                  />
                </label>
                <label className="field recruitment-full-field">
                  <span>Job Description *</span>
                  <textarea
                    required
                    rows={4}
                    value={jobForm.description}
                    onChange={(event) =>
                      setJobForm({ ...jobForm, description: event.target.value })
                    }
                    placeholder="Describe the role and responsibilities..."
                  />
                </label>
                <label className="field recruitment-full-field">
                  <span>Requirements</span>
                  <textarea
                    rows={3}
                    value={jobForm.requirements}
                    onChange={(event) =>
                      setJobForm({ ...jobForm, requirements: event.target.value })
                    }
                    placeholder="Skills, qualifications, and experience..."
                  />
                </label>
              </div>
              <div className="modal-actions recruitment-modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setModal(null)}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button" disabled={saving}>
                  {saving ? 'Creating...' : 'Create Job Opening'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {modal === 'application' && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setModal(null)
          }}
        >
          <section
            className="modal recruitment-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="recruitment-application-modal-title"
          >
            <div className="modal-header">
              <div>
                <h2 id="recruitment-application-modal-title">Add Candidate</h2>
                <p className="muted">Record an application for an open vacancy.</p>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setModal(null)}
                aria-label="Close form"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={createApplication}>
              <div className="form-grid recruitment-form-grid">
                <label className="field recruitment-full-field">
                  <span>Job Opening *</span>
                  <select
                    required
                    value={applicationForm.job}
                    onChange={(event) =>
                      setApplicationForm({
                        ...applicationForm,
                        job: event.target.value,
                      })
                    }
                  >
                    <option value="">Select a job</option>
                    {jobs
                      .filter((job) => job.status === 'OPEN')
                      .map((job) => (
                        <option key={job.id} value={job.id}>
                          {job.title} — {job.department}
                        </option>
                      ))}
                  </select>
                </label>
                <label className="field">
                  <span>Candidate Name *</span>
                  <input
                    required
                    value={applicationForm.full_name}
                    onChange={(event) =>
                      setApplicationForm({
                        ...applicationForm,
                        full_name: event.target.value,
                      })
                    }
                    placeholder="Full name"
                  />
                </label>
                <label className="field">
                  <span>Email Address *</span>
                  <input
                    required
                    type="email"
                    value={applicationForm.email}
                    onChange={(event) =>
                      setApplicationForm({
                        ...applicationForm,
                        email: event.target.value,
                      })
                    }
                    placeholder="candidate@example.com"
                  />
                </label>
                <label className="field recruitment-full-field">
                  <span>Phone Number</span>
                  <input
                    value={applicationForm.phone}
                    onChange={(event) =>
                      setApplicationForm({
                        ...applicationForm,
                        phone: event.target.value,
                      })
                    }
                    placeholder="Phone number"
                  />
                </label>
                <label className="field recruitment-full-field">
                  <span>Resume (PDF or document)</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(event) =>
                      setResume(event.target.files?.[0] || null)
                    }
                  />
                </label>
                <label className="field recruitment-full-field">
                  <span>Cover Letter</span>
                  <textarea
                    rows={4}
                    value={applicationForm.cover_letter}
                    onChange={(event) =>
                      setApplicationForm({
                        ...applicationForm,
                        cover_letter: event.target.value,
                      })
                    }
                    placeholder="Optional cover letter or notes..."
                  />
                </label>
              </div>
              <div className="modal-actions recruitment-modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setModal(null)}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button" disabled={saving}>
                  {saving ? 'Saving...' : 'Add Candidate'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}