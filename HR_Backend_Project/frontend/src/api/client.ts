import axios, { type InternalAxiosRequestConfig } from 'axios'

declare module 'axios' {
  interface InternalAxiosRequestConfig<D = any> {
    _retry?: boolean
  }
}

// Production: the API is served from the same domain under /api.
// Local development: set VITE_API_BASE_URL=http://127.0.0.1:8000/api in
// frontend/.env if you are not using a proxy.
const baseURL = import.meta.env.VITE_API_BASE_URL || '/api'

export const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem('pd_access')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(error)
    }

    const original = error.config

    if (
      error.response?.status !== 401 ||
      !original ||
      original._retry ||
      String(original.url ?? '').includes('token/')
    ) {
      return Promise.reject(error)
    }

    const refreshToken = localStorage.getItem('pd_refresh')

    if (!refreshToken) {
      return Promise.reject(error)
    }

    original._retry = true

    try {
      const refreshResponse = await axios.post<{ access: string }>(
        `${baseURL.replace(/\/$/, '')}/token/refresh/`,
        { refresh: refreshToken },
        { timeout: 15000 },
      )

      const newAccessToken = refreshResponse.data.access

      localStorage.setItem('pd_access', newAccessToken)
      original.headers.Authorization = `Bearer ${newAccessToken}`

      return api(original)
    } catch (refreshError) {
      localStorage.removeItem('pd_access')
      localStorage.removeItem('pd_refresh')

      return Promise.reject(refreshError)
    }
  },
)

export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'Cannot reach the server. Please check your internet connection and try again.'
    }

    const data: unknown = error.response.data

    if (typeof data === 'string') {
      return data
    }

    if (data && typeof data === 'object') {
      const details = data as Record<string, unknown>

      if (details.detail) {
        return String(details.detail)
      }

      return Object.entries(details)
        .map(([key, value]) => {
          const message = Array.isArray(value)
            ? value.join(', ')
            : typeof value === 'object' && value !== null
              ? JSON.stringify(value)
              : String(value)

          return `${key}: ${message}`
        })
        .join(' | ')
    }

    return `Request failed (${error.response.status}).`
  }

  return error instanceof Error
    ? error.message
    : 'An unexpected error occurred.'
}