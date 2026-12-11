import type { TokenResponse } from './types'

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/backend'
const STORAGE_KEY = 'ft.tokens'

export type Tokens = TokenResponse

export class ApiError extends Error {
  status: number
  details: string[]

  constructor(message: string, status: number, details: string[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

export function getTokens(): Tokens | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Tokens) : null
  } catch {
    return null
  }
}

export function setTokens(tokens: Tokens): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens))
}

export function clearTokens(): void {
  localStorage.removeItem(STORAGE_KEY)
}

interface ValidationIssue {
  loc?: Array<string | number>
  msg?: string
}

async function toApiError(response: Response): Promise<ApiError> {
  let body: unknown
  try {
    body = await response.json()
  } catch {
    body = null
  }

  const detail = (body as { detail?: unknown } | null)?.detail

  if (typeof detail === 'string') {
    return new ApiError(detail, response.status)
  }

  if (Array.isArray(detail)) {
    const details = (detail as ValidationIssue[]).map((issue) => {
      const field = issue.loc?.filter((part) => part !== 'body').join('.')
      const message = issue.msg ?? 'Invalid value'
      return field ? `${field}: ${message}` : message
    })
    return new ApiError(details[0] ?? 'Validation failed', response.status, details)
  }

  return new ApiError(response.statusText || 'Request failed', response.status)
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  token?: string
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token } = options
  const headers: Record<string, string> = { Accept: 'application/json' }

  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  console.log("BASE_URL", BASE_URL)

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (!response.ok) throw await toApiError(response)
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

export async function refreshTokens(): Promise<Tokens> {
  const tokens = getTokens()
  if (!tokens?.refresh_token) throw new ApiError('Not authenticated', 401)

  const refreshed = await request<Tokens>('/api/v1/auth/refresh', {
    method: 'POST',
    body: { refresh_token: tokens.refresh_token },
  })
  setTokens(refreshed)
  return refreshed
}

export async function authenticatedRequest<T>(
  path: string,
  options: Omit<RequestOptions, 'token'> = {},
): Promise<T> {
  const send = (token?: string) => request<T>(path, { ...options, token })

  try {
    return await send(getTokens()?.access_token)
  } catch (error) {
    const canRefresh = getTokens()?.refresh_token
    if (error instanceof ApiError && error.status === 401 && canRefresh) {
      try {
        const tokens = await refreshTokens()
        return await send(tokens.access_token)
      } catch {
        clearTokens()
        throw error
      }
    }
    throw error
  }
}

export async function publicRequest<T>(
  path: string,
  options: Omit<RequestOptions, 'token'> = {},
): Promise<T> {
  return request<T>(path, options)
}

export { BASE_URL }
