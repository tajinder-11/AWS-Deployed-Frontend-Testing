import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authApi, usersApi } from '@/api'
import {
  clearTokens,
  getTokens,
  refreshTokens,
  setTokens,
  type Tokens,
  type User,
} from '@/api'
import { AuthContext, type AuthStatus } from './context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [tokens, setTokensState] = useState<Tokens | null>(() => getTokens())
  const [status, setStatus] = useState<AuthStatus>('loading')

  const reloadUser = useCallback(async (): Promise<User> => {
    const response = await usersApi.getCurrentUser()
    setUser(response.user)
    setTokensState(getTokens())
    setStatus('authenticated')
    return response.user
  }, [])

  const login = useCallback(
    async (payload: Parameters<typeof authApi.login>[0]) => {
      const nextTokens = await authApi.login(payload)
      setTokens(nextTokens)
      setTokensState(nextTokens)
      await reloadUser()
    },
    [reloadUser],
  )

  const signup = useCallback(
    async (payload: Parameters<typeof authApi.signup>[0]) => {
      const nextTokens = await authApi.signup(payload)
      setTokens(nextTokens)
      setTokensState(nextTokens)
      await reloadUser()
    },
    [reloadUser],
  )

  const logout = useCallback(async () => {
    const current = getTokens()
    try {
      if (current?.refresh_token) {
        await authApi.logout({ refresh_token: current.refresh_token })
      }
    } catch {
      // Logout locally even if the server cannot revoke the refresh token.
    } finally {
      clearTokens()
      setTokensState(null)
      setUser(null)
      setStatus('unauthenticated')
    }
  }, [])

  const refreshSession = useCallback(async (): Promise<Tokens> => {
    const nextTokens = await refreshTokens()
    setTokensState(nextTokens)
    return nextTokens
  }, [])

  useEffect(() => {
    let active = true

    const bootstrap = async () => {
      if (!getTokens()?.access_token) {
        if (active) setStatus('unauthenticated')
        return
      }
      try {
        await reloadUser()
      } catch {
        clearTokens()
        if (active) {
          setUser(null)
          setTokensState(null)
          setStatus('unauthenticated')
        }
      }
    }

    void bootstrap()

    return () => {
      active = false
    }
  }, [reloadUser])

  const value = useMemo(
    () => ({
      user,
      tokens,
      status,
      login,
      signup,
      logout,
      refreshSession,
      reloadUser,
    }),
    [user, tokens, status, login, signup, logout, refreshSession, reloadUser],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
