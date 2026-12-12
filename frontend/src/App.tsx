
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './state/AuthContext'
import Layout from './components/Layout'

// Pages
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Dashboard from './pages/Dashboard'
import Employees from './pages/Employees'
import Attendance from './pages/Attendance'
import Departments from './pages/Departments'
import LeaveApprovals from './pages/LeaveApprovals'
import Recruitment from './pages/Recruitment'
import Payroll from './pages/Payroll'
import MyDashboard from './pages/Dashboard'
import MyAttendance from './pages/Attendance'
import MyLeaveRequests from './pages/LeaveApprovals'
import Profile from './pages/Profile'
import Home from './pages/Home'
import About from './pages/About'
import Contact from './pages/Contact'
import Careers from './pages/Careers'

type AuthUser = {
  role?: string
  user_type?: string
  is_employee?: boolean
}

function getUserRole(user: unknown): string {
  if (!user || typeof user !== 'object') return ''

  const account = user as AuthUser

  return String(account.role || account.user_type || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
}

function isAdminUser(user: unknown): boolean {
  const role = getUserRole(user)

  return [
    'admin',
    'administrator',
    'superadmin',
    'super_admin',
    'hr',
    'hr_admin',
    'hr_manager',
  ].includes(role)
}

function isEmployeeUser(user: unknown): boolean {
  if (!user || typeof user !== 'object') return false

  const account = user as AuthUser
  const role = getUserRole(user)

  return (
    ['employee', 'staff', 'worker'].includes(role) ||
    account.is_employee === true
  )
}

function getDefaultDestination(user: unknown): string {
  if (isAdminUser(user)) return '/dashboard'
  if (isEmployeeUser(user)) return '/my-dashboard'

  return '/careers'
}

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <p>Loading your account...</p>
    </div>
  )
}

function ProtectedRoutes() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <LoadingScreen />
  }

  if (!user) {
    const requestedPath =
      location.pathname + location.search + location.hash

    return (
      <Navigate
        to="/login"
        replace
        state={{ from: requestedPath }}
      />
    )
  }

  return <Layout />
}

function SignedInRedirect() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <LoadingScreen />
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  const state = location.state as { from?: unknown } | null
  const requestedPath = state?.from

  if (
    typeof requestedPath === 'string' &&
    requestedPath.startsWith('/') &&
    !requestedPath.startsWith('//') &&
    !['/login', '/register', '/home-redirect'].includes(
      requestedPath.split(/[?#]/)[0],
    )
  ) {
    return <Navigate to={requestedPath} replace />
  }

  return <Navigate to={getDefaultDestination(user)} replace />
}

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/careers" element={<Careers />} />

      {/* Redirect signed-in users */}
      <Route
        path="/home-redirect"
        element={<SignedInRedirect />}
      />

      {/* Protected routes: Layout renders the nested Outlet */}
      <Route element={<ProtectedRoutes />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/employees" element={<Employees />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/departments" element={<Departments />} />
        <Route path="/leave-approvals" element={<LeaveApprovals />} />
        <Route path="/recruitment" element={<Recruitment />} />
        <Route path="/payroll" element={<Payroll />} />

        <Route path="/my-dashboard" element={<MyDashboard />} />
        <Route path="/my-attendance" element={<MyAttendance />} />
        <Route path="/my-leave-requests" element={<MyLeaveRequests />} />

        <Route path="/profile" element={<Profile />} />
      </Route>

      {/* Unknown routes */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
