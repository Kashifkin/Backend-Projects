export type Role = 'ADMIN' | 'HR' | 'EMPLOYEE'

export interface User {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  role: Role
  is_active: boolean
  profile_picture?: string | null
}

export interface Department {
  id: number
  name: string
  description: string
  employee_count: number
  created_at: string
}
export interface Employee {
  id: number
  user: number | null
  user_username: string | null
  employee_id: string
  full_name: string
  email: string
  phone: string
  department: number | null
  department_name: string | null
  job_title: string
  hire_date: string
  monthly_salary: string | null
  status: 'ACTIVE' | 'INACTIVE'
  created_at: string
  updated_at: string
  profile_picture?: string | null
}
export interface Dashboard {
  total_employees: number
  inactive_employees: number
  departments: number
  recent_employees: Employee[]
  employees_by_department: { name: string; count: number }[]
}
