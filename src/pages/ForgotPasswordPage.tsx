import { ArrowLeft, Mail, ShieldCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authApi } from '@/api'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { PasswordField } from '@/components/ui/PasswordField'
import { TextField } from '@/components/ui/TextField'
import { getErrorMessage, type NormalizedError } from '@/lib/errors'

export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [step, setStep] = useState<'email' | 'reset'>('email')
  const [error, setError] = useState<NormalizedError | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleRequestOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setNotice(null)
    setSubmitting(true)
    try {
      const response = await authApi.forgotPassword({ email: email.trim() })
      setNotice(response.message || 'If the email is registered, an OTP has been sent.')
      setStep('reset')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  const handleResetPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await authApi.resetPassword({
        email: email.trim(),
        otp: otp.trim(),
        new_password: newPassword,
      })
      navigate('/login', {
        replace: true,
        state: { passwordReset: true },
      })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title={step === 'email' ? 'Forgot your password?' : 'Reset your password'}
      subtitle={
        step === 'email'
          ? 'Enter your email and we’ll send you a one-time code.'
          : `Enter the OTP sent to ${email.trim()} and choose a new password.`
      }
      footer={
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to sign in
        </Link>
      }
    >
      <div className="space-y-5">
        {error && (
          <Alert variant="error" title="Password recovery failed" details={error.details}>
            <p>{error.message}</p>
          </Alert>
        )}

        {notice && (
          <Alert variant="success" title="Check your inbox">
            <p>{notice}</p>
          </Alert>
        )}

        {step === 'email' ? (
          <form className="space-y-5" onSubmit={handleRequestOtp} noValidate>
            <TextField
              label="Email address"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@company.com"
              leftIcon={<Mail className="size-4" aria-hidden="true" />}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <Button type="submit" fullWidth loading={submitting}>
              Send OTP
            </Button>
          </form>
        ) : (
          <form className="space-y-5" onSubmit={handleResetPassword} noValidate>
            <TextField
              label="One-time password (OTP)"
              name="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="Enter the code from your email"
              leftIcon={<ShieldCheck className="size-4" aria-hidden="true" />}
              value={otp}
              onChange={(event) => setOtp(event.target.value)}
              required
            />
            <PasswordField
              label="New password"
              name="new-password"
              autoComplete="new-password"
              placeholder="Choose a new password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              required
            />
            <Button type="submit" fullWidth loading={submitting}>
              Reset password
            </Button>
            <button
              type="button"
              onClick={() => {
                setError(null)
                setNotice(null)
                setStep('email')
              }}
              className="w-full text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
            >
              Use a different email
            </button>
          </form>
        )}
      </div>
    </AuthLayout>
  )
}
