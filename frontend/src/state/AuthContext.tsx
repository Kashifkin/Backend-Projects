
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import { api } from '../api'
import type { User } from '../types'

interface AuthValue {
  user: User | null
  loading: boolean
  signIn: (username: string, password: string) => Promise<User>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthValue | undefined>(undefined)

export function AuthProvider({
  children,
}: {
  children: ReactNode
}) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // Restore an existing session when the app starts.
  useEffect(() => {
    let active = true

    async function restoreSession() {
      const accessToken = localStorage.getItem('pd_access')

      if (!accessToken) {
        localStorage.removeItem('pd_refresh')

        if (active) {
          setUser(null)
          setLoading(false)
        }

        return
      }

      try {
        const response = await api.get<User>('me/')

        if (active) {
          setUser(response.data)
        }
      } catch {
        localStorage.removeItem('pd_access')
        localStorage.removeItem('pd_refresh')

        if (active) {
          setUser(null)
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void restoreSession()

    return () => {
      active = false
    }
  }, [])

  // Authenticate and fetch the current user's profile.
  const signIn = useCallback(
    async (
      username: string,
      password: string,
    ): Promise<User> => {
      const response = await api.post<{
        access: string
        refresh: string
      }>('token/', {
        username: username.trim(),
        password,
      })

      const { access, refresh } = response.data

      if (!access || !refresh) {
        throw new Error(
          'The server did not return valid login tokens.',
        )
      }

      // Store tokens before requesting the authenticated profile.
      localStorage.setItem('pd_access', access)
      localStorage.setItem('pd_refresh', refresh)

      try {
        const profileResponse = await api.get<User>('me/')
        const authenticatedUser = profileResponse.data

        if (!authenticatedUser) {
          throw new Error(
            'The server did not return a valid user profile.',
          )
        }

        setUser(authenticatedUser)

        return authenticatedUser
      } catch (error) {
        localStorage.removeItem('pd_access')
        localStorage.removeItem('pd_refresh')
        setUser(null)

        throw error
      }
    },
    [],
  )

  // Clear the local session and update the UI.
  const signOut = useCallback(async (): Promise<void> => {
    localStorage.removeItem('pd_access')
    localStorage.removeItem('pd_refresh')
    setUser(null)
  }, [])

  const value = useMemo<AuthValue>(
    () => ({
      user,
      loading,
      signIn,
      signOut,
    }),
    [user, loading, signIn, signOut],
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthValue {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider',
    )
  }

  return context
}
