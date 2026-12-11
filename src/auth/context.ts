import { createContext } from 'react'
import type { LoginRequest, SignupRequest, Tokens, User } from '@/api'

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

export interface AuthContextValue {
  user: User | null
  status: AuthStatus
  tokens: Tokens | null
  login: (payload: LoginRequest) => Promise<void>
  signup: (payload: SignupRequest) => Promise<void>
  logout: () => Promise<void>
  refreshSession: () => Promise<Tokens>
  reloadUser: () => Promise<User>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
