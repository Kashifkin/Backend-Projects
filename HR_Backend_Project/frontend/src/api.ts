import axios from 'axios'
const baseURL = import.meta.env.VITE_API_BASE_URL || '/api'
export const api = axios.create({ baseURL, timeout: 15000, headers: { 'Content-Type': 'application/json' } })
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pd_access')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})
api.interceptors.response.use(
  response => response,
  async error => {
    const original = error.config
    if (error.response?.status === 401 && original && !original._retry && !String(original.url).includes('token/')) {
      const refresh = localStorage.getItem('pd_refresh')
      if (refresh) {
        original._retry = true
        try {
          const response = await axios.post(`${baseURL.replace(/\/$/, '')}/token/refresh/`, { refresh })
          localStorage.setItem('pd_access', response.data.access)
          original.headers.Authorization = `Bearer ${response.data.access}`
          return api(original)
        } catch {
          localStorage.removeItem('pd_access')
          localStorage.removeItem('pd_refresh')
        }
      }
    }
    return Promise.reject(error)
  }
)
export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return 'Cannot reach the API. Check that Django is running and CORS is configured.'
    const data = error.response.data
    if (typeof data === 'string') return data
    if (data?.detail) return String(data.detail)
    if (data && typeof data === 'object') return Object.entries(data).map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : typeof value === 'object' ? JSON.stringify(value) : value}`).join(' | ')
    return `Request failed (${error.response.status}).`
  }
  return error instanceof Error ? error.message : 'An unexpected error occurred.'
}
