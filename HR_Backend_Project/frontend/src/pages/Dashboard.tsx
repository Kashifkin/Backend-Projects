import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import {
  Activity,
  BriefcaseBusiness,
  Building2,
  LayoutDashboard,
  RefreshCw,
  Search,
  TrendingUp,
  UserCheck,
  Users,
  UserX,
  type LucideIcon,
} from 'lucide-react'

import { api, errorMessage } from '../api'
import type { Dashboard } from '../types'
import '../styles/dashboard.css'

/* ------------------------------------------------------------------ */
/* Constants & helpers                                                 */
/* ------------------------------------------------------------------ */

type TabId = 'overview' | 'departments' | 'workforce'
type StatusFilter = 'ALL' | 'ACTIVE' | 'NOT_ACTIVE'

const TABS: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'departments', label: 'Departments', icon: Building2 },
  { id: 'workforce', label: 'Workforce', icon: Users },
]

const CHART_COLORS = [
  '#5B8DEF',
  '#34D399',
  '#A78BFA',
  '#F59E0B',
  '#F472B6',
  '#22D3EE',
  '#FB7185',
  '#A3E635',
]

const COLOR_ACTIVE = '#34D399'
const COLOR_INACTIVE = '#F59E0B'

const toNumber = (value: unknown): number => Number(value) || 0

const percentOf = (part: number, total: number): number =>
  total > 0 ? Math.round((part / total) * 100) : 0

const tone = (color: string): CSSProperties =>
  ({ '--tone': color }) as CSSProperties

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

function PanelHeader({
  icon: Icon,
  color,
  title,
  subtitle,
}: {
  icon: LucideIcon
  color: string
  title: string
  subtitle: string
}) {
  return (
    <div className="dash-panel-head">
      <div className="dash-icon dash-icon-sm" style={tone(color)}>
        <Icon size={20} aria-hidden="true" />
      </div>
      <div>
        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>
    </div>
  )
}

function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  color,
}: {
  label: string
  value: ReactNode
  detail: string
  icon: LucideIcon
  color: string
}) {
  return (
    <div className="dash-card dash-stat">
      <div className="dash-stat-top">
        <span>{label}</span>
        <div className="dash-icon" style={tone(color)}>
          <Icon size={21} aria-hidden="true" />
        </div>
      </div>
      <div className="dash-stat-value">{value}</div>
      <div className="dash-stat-detail">{detail}</div>
    </div>
  )
}

function EmptyState({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <div className="dash-empty">
      <Icon size={30} aria-hidden="true" />
      <p>{text}</p>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const isActive = status === 'ACTIVE'
  return (
    <span
      className="dash-badge"
      style={tone(isActive ? COLOR_ACTIVE : COLOR_INACTIVE)}
    >
      {status}
    </span>
  )
}

/** Ring chart drawn with SVG so it stays crisp at any size. */
function Donut({
  active,
  inactive,
}: {
  active: number
  inactive: number
}) {
  const total = active + inactive
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const activeLength = total > 0 ? (active / total) * circumference : 0

  return (
    <div
      className="dash-donut"
      role="img"
      aria-label={`${percentOf(active, total)}% of employees are active`}
    >
      <svg viewBox="0 0 140 140" aria-hidden="true">
        <circle className="dash-donut-track" cx="70" cy="70" r={radius} />
        {total > 0 && (
          <>
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={COLOR_INACTIVE}
              strokeWidth="16"
            />
            <circle
              className="dash-donut-active"
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={COLOR_ACTIVE}
              strokeWidth="16"
              strokeLinecap="butt"
              strokeDasharray={`${activeLength} ${circumference}`}
              transform="rotate(-90 70 70)"
            />
          </>
        )}
      </svg>
      <div className="dash-donut-label">
        <strong>{percentOf(active, total)}%</strong>
        <span>Active</span>
      </div>
    </div>
  )
}

function Legend({ active, inactive }: { active: number; inactive: number }) {
  return (
    <div className="dash-legend">
      <div style={tone(COLOR_ACTIVE)}>
        <span className="dash-swatch" />
        <div>
          <small>Active employees</small>
          <strong>{active}</strong>
        </div>
      </div>
      <div style={tone(COLOR_INACTIVE)}>
        <span className="dash-swatch" />
        <div>
          <small>Inactive employees</small>
          <strong>{inactive}</strong>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function DashboardPage() {
  const [data, setData] = useState<Dashboard | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null)

  const [tab, setTab] = useState<TabId>('overview')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    else setLoading(true)
    setError('')

    try {
      const response = await api.get<Dashboard>('dashboard/')
      setData(response.data)
      setUpdatedAt(new Date())
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  /* Everything below is derived from the real API response only. */
  const stats = useMemo(() => {
    const total = toNumber(data?.total_employees)
    const inactive = toNumber(data?.inactive_employees)
    const active = Math.max(0, total - inactive)

    const departments = [...(data?.employees_by_department ?? [])]
      .map((department) => ({
        name: department.name,
        count: toNumber(department.count),
      }))
      .sort((a, b) => b.count - a.count)

    const assigned = departments.reduce((sum, d) => sum + d.count, 0)
    const departmentTotal = toNumber(data?.departments)

    return {
      total,
      inactive,
      active,
      activePercent: percentOf(active, total),
      departments,
      departmentTotal,
      largest: departments[0] ?? null,
      maxCount: Math.max(1, ...departments.map((d) => d.count)),
      averageTeam:
        departmentTotal > 0
          ? Math.round((total / departmentTotal) * 10) / 10
          : 0,
      unassigned: Math.max(0, total - assigned),
    }
  }, [data])

  const recent = data?.recent_employees ?? []

  const filteredRecent = useMemo(() => {
    const needle = query.trim().toLowerCase()

    return recent.filter((employee) => {
      const isActive = employee.status === 'ACTIVE'

      if (statusFilter === 'ACTIVE' && !isActive) return false
      if (statusFilter === 'NOT_ACTIVE' && isActive) return false
      if (!needle) return true

      return [
        employee.full_name,
        employee.employee_id,
        employee.department_name,
      ]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(needle))
    })
  }, [recent, query, statusFilter])

  /* ------------------------------ States ----------------------------- */

  if (loading) {
    return (
      <div className="dash-loading" role="status" aria-live="polite">
        <span className="dash-spinner" aria-hidden="true" />
        Loading HR analytics…
      </div>
    )
  }

  if (error && !data) {
    return (
      <div className="dash">
        <div className="alert error" role="alert">
          {error}
        </div>
        <button className="dash-button" type="button" onClick={() => load()}>
          <RefreshCw size={16} aria-hidden="true" />
          Try again
        </button>
      </div>
    )
  }

  if (!data) return null

  /* ------------------------------ Views ------------------------------ */

  const overview = (
    <>
      <div className="dash-stats">
        <StatCard
          label="Total employees"
          value={stats.total}
          detail="All employee records"
          icon={Users}
          color="#5B8DEF"
        />
        <StatCard
          label="Active employees"
          value={stats.active}
          detail={`${stats.activePercent}% of the workforce`}
          icon={UserCheck}
          color={COLOR_ACTIVE}
        />
        <StatCard
          label="Inactive employees"
          value={stats.inactive}
          detail="Not currently active"
          icon={UserX}
          color={COLOR_INACTIVE}
        />
        <StatCard
          label="Departments"
          value={stats.departmentTotal}
          detail="Across the organization"
          icon={Building2}
          color="#A78BFA"
        />
      </div>

      <div className="dash-grid">
        <section className="dash-card dash-panel">
          <PanelHeader
            icon={TrendingUp}
            color="#5B8DEF"
            title="Employees by department"
            subtitle="Compare how your workforce is distributed"
          />

          {stats.departments.length === 0 ? (
            <EmptyState
              icon={Building2}
              text="No department data available yet."
            />
          ) : (
            <ul className="dash-bars">
              {stats.departments.map((department, index) => (
                <li key={department.name}>
                  <div className="dash-bar-label">
                    <span>{department.name}</span>
                    <strong>{department.count}</strong>
                  </div>
                  <div className="dash-bar-track">
                    <div
                      className="dash-bar-fill"
                      style={{
                        width: `${(department.count / stats.maxCount) * 100}%`,
                        background: CHART_COLORS[index % CHART_COLORS.length],
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="dash-card dash-panel">
          <PanelHeader
            icon={BriefcaseBusiness}
            color={COLOR_ACTIVE}
            title="Workforce status"
            subtitle="Active versus inactive employees"
          />

          <div className="dash-donut-row">
            <Donut active={stats.active} inactive={stats.inactive} />
            <Legend active={stats.active} inactive={stats.inactive} />
          </div>

          <div className="dash-foot">
            Total workforce: <strong>{stats.total}</strong>
          </div>
        </section>
      </div>
    </>
  )

  const departmentsView = (
    <>
      <div className="dash-stats">
        <StatCard
          label="Departments"
          value={stats.departmentTotal}
          detail="Across the organization"
          icon={Building2}
          color="#A78BFA"
        />
        <StatCard
          label="Largest department"
          value={stats.largest ? stats.largest.count : 0}
          detail={stats.largest ? stats.largest.name : 'No data yet'}
          icon={TrendingUp}
          color="#5B8DEF"
        />
        <StatCard
          label="Average team size"
          value={stats.averageTeam}
          detail="Employees per department"
          icon={Users}
          color="#22D3EE"
        />
        <StatCard
          label="Not in a department"
          value={stats.unassigned}
          detail="Employees without a department"
          icon={UserX}
          color={COLOR_INACTIVE}
        />
      </div>

      <section className="dash-card dash-panel">
        <PanelHeader
          icon={Building2}
          color="#A78BFA"
          title="Department breakdown"
          subtitle="Ranked by number of employees"
        />

        {stats.departments.length === 0 ? (
          <EmptyState
            icon={Building2}
            text="No department data available yet."
          />
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th scope="col">Rank</th>
                  <th scope="col">Department</th>
                  <th scope="col">Employees</th>
                  <th scope="col">Share of workforce</th>
                </tr>
              </thead>
              <tbody>
                {stats.departments.map((department, index) => {
                  const share = percentOf(department.count, stats.total)
                  return (
                    <tr key={department.name}>
                      <td className="dash-muted">{index + 1}</td>
                      <td className="dash-strong">{department.name}</td>
                      <td>{department.count}</td>
                      <td>
                        <div className="dash-share">
                          <div className="dash-bar-track">
                            <div
                              className="dash-bar-fill"
                              style={{
                                width: `${share}%`,
                                background:
                                  CHART_COLORS[index % CHART_COLORS.length],
                              }}
                            />
                          </div>
                          <span>{share}%</span>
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
    </>
  )

  const workforceView = (
    <>
      <div className="dash-grid">
        <section className="dash-card dash-panel">
          <PanelHeader
            icon={BriefcaseBusiness}
            color={COLOR_ACTIVE}
            title="Workforce status"
            subtitle="Active versus inactive employees"
          />
          <div className="dash-donut-row">
            <Donut active={stats.active} inactive={stats.inactive} />
            <Legend active={stats.active} inactive={stats.inactive} />
          </div>
        </section>

        <div className="dash-stats dash-stats-stack">
          <StatCard
            label="Active rate"
            value={`${stats.activePercent}%`}
            detail={`${stats.active} of ${stats.total} employees`}
            icon={UserCheck}
            color={COLOR_ACTIVE}
          />
          <StatCard
            label="Inactive rate"
            value={`${stats.total > 0 ? 100 - stats.activePercent : 0}%`}
            detail={`${stats.inactive} of ${stats.total} employees`}
            icon={UserX}
            color={COLOR_INACTIVE}
          />
        </div>
      </div>

      <section className="dash-card dash-panel dash-flush">
        <div className="dash-table-head">
          <PanelHeader
            icon={Users}
            color="#5B8DEF"
            title="Recent employees"
            subtitle="Latest records from your HR database"
          />

          <div className="dash-tools">
            <label className="dash-search">
              <Search size={16} aria-hidden="true" />
              <span className="sr-only">Search recent employees</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search name, ID, or department"
              />
            </label>

            <div className="dash-segment" role="group" aria-label="Filter by status">
              {(
                [
                  ['ALL', 'All'],
                  ['ACTIVE', 'Active'],
                  ['NOT_ACTIVE', 'Not active'],
                ] as [StatusFilter, string][]
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={statusFilter === value}
                  onClick={() => setStatusFilter(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {recent.length === 0 ? (
          <EmptyState icon={Users} text="No employee records available yet." />
        ) : filteredRecent.length === 0 ? (
          <EmptyState icon={Search} text="No employees match your search." />
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th scope="col">Employee</th>
                  <th scope="col">Employee ID</th>
                  <th scope="col">Department</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecent.map((employee) => (
                  <tr key={employee.id}>
                    <td className="dash-strong">{employee.full_name}</td>
                    <td className="dash-muted">{employee.employee_id}</td>
                    <td className="dash-muted">
                      {employee.department_name || 'Unassigned'}
                    </td>
                    <td>
                      <StatusBadge status={employee.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )

  /* ------------------------------ Render ----------------------------- */

  return (
    <div className="dash">
      <header className="dash-header">
        <div>
          <h2>HR dashboard</h2>
          <p>Workforce insights and organizational performance.</p>
        </div>

        <div className="dash-header-actions">
          <span className="dash-live">
            <Activity size={16} aria-hidden="true" />
            {updatedAt
              ? `Updated ${updatedAt.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}`
              : 'Connected to HR data'}
          </span>

          <button
            className="dash-button"
            type="button"
            onClick={() => load(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? 'dash-spin' : undefined}
              aria-hidden="true"
            />
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
      </header>

      {error && (
        <div className="alert error" role="alert">
          {error}
        </div>
      )}

      <div className="dash-tabs" role="tablist" aria-label="Dashboard views">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            id={`dash-tab-${id}`}
            type="button"
            role="tab"
            aria-selected={tab === id}
            aria-controls={`dash-panel-${id}`}
            onClick={() => setTab(id)}
          >
            <Icon size={16} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      <div
        className="dash-view"
        id={`dash-panel-${tab}`}
        role="tabpanel"
        aria-labelledby={`dash-tab-${tab}`}
        key={tab}
      >
        {tab === 'overview' && overview}
        {tab === 'departments' && departmentsView}
        {tab === 'workforce' && workforceView}
      </div>
    </div>
  )
}