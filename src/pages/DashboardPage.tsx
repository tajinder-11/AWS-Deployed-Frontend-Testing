import {
  Activity,
  CheckCircle2,
  Copy,
  Database,
  KeyRound,
  RefreshCw,
  Server,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { healthApi, type HealthResponse, type RootResponse } from '@/api'
import { useAuth } from '@/auth/useAuth'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { cn } from '@/lib/cn'
import { getErrorMessage } from '@/lib/errors'
import { getInitials, maskToken } from '@/lib/format'

interface ApiSnapshot {
  loading: boolean
  root?: RootResponse
  health?: HealthResponse
  error?: string
}

const endpoints = [
  { method: 'POST', path: '/api/v1/auth/signup', label: 'Create account' },
  { method: 'POST', path: '/api/v1/auth/login', label: 'Sign in' },
  { method: 'POST', path: '/api/v1/auth/refresh', label: 'Refresh tokens' },
  { method: 'POST', path: '/api/v1/auth/logout', label: 'Sign out' },
  { method: 'POST', path: '/api/v1/auth/forgot-password', label: 'Request password reset OTP' },
  { method: 'POST', path: '/api/v1/auth/reset-password', label: 'Reset password' },
  { method: 'GET', path: '/api/v1/users/get_user', label: 'Get current user' },
  { method: 'GET', path: '/', label: 'API root' },
  { method: 'GET', path: '/health', label: 'Health check' },
]

function MethodBadge({ method }: { method: string }) {
  const tone =
    method === 'GET'
      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
      : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
  return (
    <span
      className={cn(
        'rounded px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide',
        tone,
      )}
    >
      {method}
    </span>
  )
}

function StatCard({
  label,
  value,
  icon,
  tone,
}: {
  label: string
  value: string
  icon: ReactNode
  tone: 'success' | 'neutral' | 'warning'
}) {
  return (
    <Card className="flex items-center gap-4 p-5">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {label}
        </p>
        <div className="mt-1">
          <StatusBadge tone={tone}>{value}</StatusBadge>
        </div>
      </div>
    </Card>
  )
}

export function DashboardPage() {
  const { user, tokens, refreshSession, reloadUser } = useAuth()

  const [api, setApi] = useState<ApiSnapshot>({ loading: true })
  const [refreshing, setRefreshing] = useState(false)
  const [reloading, setReloading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [sessionNote, setSessionNote] = useState<
    { variant: 'success' | 'error'; message: string } | null
  >(null)
  const [profileNote, setProfileNote] = useState<
    { variant: 'success' | 'error'; message: string } | null
  >(null)

  const loadApi = useCallback(async () => {
    const [root, health] = await Promise.allSettled([
      healthApi.getRoot(),
      healthApi.getHealth(),
    ])
    setApi({
      loading: false,
      root: root.status === 'fulfilled' ? root.value : undefined,
      health: health.status === 'fulfilled' ? health.value : undefined,
      error:
        root.status === 'rejected' || health.status === 'rejected'
          ? 'One or more endpoints are unreachable.'
          : undefined,
    })
  }, [])

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- state updates only after the awaited fetch resolves
    void loadApi()
  }, [loadApi])

  const handleRecheck = async () => {
    setApi({ loading: true })
    await loadApi()
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    setSessionNote(null)
    try {
      await refreshSession()
      setSessionNote({ variant: 'success', message: 'Session tokens refreshed successfully.' })
    } catch (error) {
      setSessionNote({ variant: 'error', message: getErrorMessage(error).message })
    } finally {
      setRefreshing(false)
    }
  }

  const handleReloadProfile = async () => {
    setReloading(true)
    setProfileNote(null)
    try {
      await reloadUser()
      setProfileNote({ variant: 'success', message: 'Profile reloaded from /users/get_user.' })
    } catch (error) {
      setProfileNote({ variant: 'error', message: getErrorMessage(error).message })
    } finally {
      setReloading(false)
    }
  }

  const handleCopy = async () => {
    if (!tokens?.access_token) return
    try {
      await navigator.clipboard.writeText(tokens.access_token)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  const firstName = user?.name?.split(' ')[0] ?? 'there'
  const apiHealthy = Boolean(api.health) && !api.error

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Welcome back, {firstName}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage your account, session, and API connectivity.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Account"
          value="Authenticated"
          icon={<ShieldCheck className="size-5" aria-hidden="true" />}
          tone="success"
        />
        <StatCard
          label="Token type"
          value={tokens?.token_type ?? 'bearer'}
          icon={<KeyRound className="size-5" aria-hidden="true" />}
          tone="neutral"
        />
        <StatCard
          label="API"
          value={api.loading ? 'Checking…' : apiHealthy ? 'Healthy' : 'Unavailable'}
          icon={<Activity className="size-5" aria-hidden="true" />}
          tone={api.loading ? 'warning' : apiHealthy ? 'success' : 'warning'}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="space-y-6">
            <CardHeader
              title="Profile"
              description="Account details returned by the protected user endpoint."
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<RefreshCw className="size-4" aria-hidden="true" />}
                  loading={reloading}
                  onClick={handleReloadProfile}
                >
                  Reload
                </Button>
              }
            />

            <div className="flex items-center gap-4">
              <span className="grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-sky-500 text-xl font-semibold text-white">
                {getInitials(user?.name ?? 'U')}
              </span>
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold text-slate-900 dark:text-white">
                  {user?.name}
                </p>
                <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                  {user?.email}
                </p>
              </div>
            </div>

            <dl className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  User name
                </dt>
                <dd className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                  {user?.name}
                </dd>
              </div>
              <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Email
                </dt>
                <dd className="mt-1 truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                  {user?.email}
                </dd>
              </div>
              <div className="rounded-lg border border-slate-200 p-4 sm:col-span-2 dark:border-slate-800">
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  User ID
                </dt>
                <dd className="mt-1 font-mono text-sm text-slate-900 dark:text-slate-100">
                  {user?._id}
                </dd>
              </div>
            </dl>

            {profileNote && (
              <Alert variant={profileNote.variant}>{profileNote.message}</Alert>
            )}
          </Card>

          <Card className="space-y-6">
            <CardHeader
              title="Session"
              description="Access and refresh tokens stored for this browser session."
            />

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Access token
                  </p>
                  <p className="mt-1 truncate font-mono text-sm text-slate-900 dark:text-slate-100">
                    {maskToken(tokens?.access_token)}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopy}
                  leftIcon={
                    copied ? (
                      <CheckCircle2 className="size-4" aria-hidden="true" />
                    ) : (
                      <Copy className="size-4" aria-hidden="true" />
                    )
                  }
                >
                  {copied ? 'Copied' : 'Copy'}
                </Button>
              </div>
              <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Refresh token
                </p>
                <p className="mt-1 truncate font-mono text-sm text-slate-900 dark:text-slate-100">
                  {maskToken(tokens?.refresh_token)}
                </p>
              </div>
            </div>

            {sessionNote && (
              <Alert variant={sessionNote.variant}>{sessionNote.message}</Alert>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <Button
                leftIcon={<RefreshCw className="size-4" aria-hidden="true" />}
                loading={refreshing}
                onClick={handleRefresh}
              >
                Refresh session
              </Button>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Calls <span className="font-mono">POST /auth/refresh</span> and rotates your tokens.
              </p>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="space-y-5">
            <CardHeader
              title="API status"
              description="Live checks against the backend."
              action={
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRecheck}
                  loading={api.loading}
                  aria-label="Re-check API status"
                >
                  <RefreshCw className="size-4" aria-hidden="true" />
                </Button>
              }
            />

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                  <Server className="size-4 text-slate-400" aria-hidden="true" />
                  <span className="font-mono text-xs">/</span>
                </div>
                <StatusBadge tone={api.root ? 'success' : api.loading ? 'warning' : 'danger'}>
                  {api.root ? 'Online' : api.loading ? 'Checking' : 'Offline'}
                </StatusBadge>
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                  <Database className="size-4 text-slate-400" aria-hidden="true" />
                  <span className="font-mono text-xs">/health</span>
                </div>
                <StatusBadge
                  tone={api.health ? 'success' : api.loading ? 'warning' : 'danger'}
                >
                  {api.health ? 'Online' : api.loading ? 'Checking' : 'Offline'}
                </StatusBadge>
              </div>
            </div>

            {api.error && <Alert variant="warning">{api.error}</Alert>}

            <div className="space-y-1 border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <p>
                API: <span className="font-medium text-slate-700 dark:text-slate-300">{api.root?.message ?? '—'}</span>
              </p>
              <p>
                Database:{' '}
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {api.health?.database ?? api.health?.status ?? '—'}
                </span>
              </p>
            </div>
          </Card>

          <Card className="space-y-4">
            <CardHeader
              title="Endpoints"
              description="All FastAPI Auth API routes wired into the app."
            />
            <ul className="space-y-2.5">
              {endpoints.map((endpoint) => (
                <li
                  key={`${endpoint.method}-${endpoint.path}`}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <MethodBadge method={endpoint.method} />
                    <span className="truncate font-mono text-xs text-slate-600 dark:text-slate-300">
                      {endpoint.path}
                    </span>
                  </div>
                  <CheckCircle2
                    className="size-4 shrink-0 text-emerald-500"
                    aria-label={`${endpoint.label} implemented`}
                  />
                </li>
              ))}
            </ul>
          </Card>

          <Card className="space-y-3">
            <div className="flex items-center gap-2">
              <UserIcon className="size-4 text-slate-400" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Raw response
              </h2>
            </div>
            <details className="group">
              <summary className="cursor-pointer text-xs font-medium text-indigo-600 dark:text-indigo-400">
                View GET /users/get_user payload
              </summary>
              <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-950 p-3 text-[11px] leading-relaxed text-slate-200">
{JSON.stringify(user, null, 2)}
              </pre>
            </details>
          </Card>
        </div>
      </div>
    </div>
  )
}
