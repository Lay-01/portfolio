import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiCall } from '../_adminApi'
import { Lock, Mail, Eye, EyeOff, AlertCircle } from 'lucide-react'

interface LoginError {
  message: string
  attemptsRemaining?: number
  lockedUntil?: string
}

export function AdminLoginPage() {
  const navigate = useNavigate()
  const [setupRequired, setSetupRequired] = useState<boolean | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [status, setStatus] = useState<'ready' | 'submitting' | 'error'>('ready')
  const [error, setError] = useState<LoginError | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  // Check if already logged in - redirect to dashboard
  useEffect(() => {
    const token = localStorage.getItem('admin_token')
    if (token) {
      navigate('/admin', { replace: true })
      return
    }
  }, [navigate])

  useEffect(() => {
    apiCall<{ setupRequired: boolean }>('/api/admin/status')
      .then((d) => setSetupRequired(d.setupRequired))
      .catch(() => setSetupRequired(false))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('submitting')
    setError(null)

    if (setupRequired && password !== confirmPassword) {
      setError({ message: 'Passwords do not match' })
      setStatus('error')
      return
    }

    try {
      // NOTE: full reload (not navigate) — we are already at /admin, and a
      // same-path navigate does not re-render AdminAuthRoute, which would
      // leave this form mounted with the button stuck on "Signing in…".
      if (setupRequired) {
        const res: { token: string } = await apiCall('/api/admin/setup', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        })
        localStorage.setItem('admin_token', res.token)
        window.location.href = '/admin'
      } else {
        const res: { token: string } = await apiCall('/api/admin/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        })
        localStorage.setItem('admin_token', res.token)
        window.location.href = '/admin'
      }
    } catch (err: any) {
      const errData: LoginError = {
        message: err?.message || 'Authentication failed',
        attemptsRemaining: err?.attemptsRemaining,
        lockedUntil: err?.lockedUntil,
      }
      setError(errData)
      setStatus('error')
    }
  }

  const getLockoutMessage = () => {
    if (!error?.lockedUntil) return null

    const lockoutDate = new Date(error.lockedUntil)
    const now = new Date()
    const diffMs = lockoutDate.getTime() - now.getTime()

    if (diffMs <= 0) return null

    const hours = Math.floor(diffMs / (1000 * 60 * 60))
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))

    let timeStr = ''
    if (hours > 0) timeStr += `${hours}h `
    timeStr += `${minutes}m`

    return (
      <div className="flex items-center gap-2 text-sm text-[#F43F5E] bg-[#F43F5E]/10 border border-[#F43F5E]/20 rounded-[8px] p-3">
        <AlertCircle size={18} strokeWidth={1.5} className="shrink-0" />
        <div>
          <p className="font-medium">Account Locked</p>
          <p className="text-xs mt-0.5">Too many failed attempts. Try again in {timeStr}.</p>
        </div>
      </div>
    )
  }

  if (setupRequired === null) {
    return (
      <div className="w-full text-center">
        <div className="animate-pulse text-secondary-text">Checking admin status…</div>
      </div>
    )
  }

  return (
    <div className="w-full">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-semibold text-primary mb-2">
            {setupRequired ? 'Create admin account' : 'Admin sign in'}
          </h1>
          <p className="text-sm text-secondary-text">
            {setupRequired
              ? 'No admin account exists yet. Create one to secure the panel.'
              : 'Sign in to access the admin panel.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-[8px] border border-border bg-elevated p-4 space-y-3">
            <div className="flex items-center gap-3">
              <Mail size={18} strokeWidth={1.5} aria-hidden="true" className="text-secondary-text" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Admin email"
                required
                className="flex-1 bg-transparent outline-none text-primary text-sm"
              />
            </div>
            <div className="flex items-center gap-3">
              <Lock size={18} strokeWidth={1.5} aria-hidden="true" className="text-secondary-text" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
                minLength={setupRequired ? 8 : undefined}
                className="flex-1 bg-transparent outline-none text-primary text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-secondary-text hover:text-primary"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff size={18} strokeWidth={1.5} />
                ) : (
                  <Eye size={18} strokeWidth={1.5} />
                )}
              </button>
            </div>
            {setupRequired && (
              <div className="flex items-center gap-3">
                <Lock size={18} strokeWidth={1.5} aria-hidden="true" className="text-secondary-text" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  required
                  minLength={8}
                  className="flex-1 bg-transparent outline-none text-primary text-sm"
                />
              </div>
            )}
          </div>

          {getLockoutMessage()}

          {error && !error.lockedUntil && (
            <div className="flex items-center gap-2 text-sm text-[#F43F5E] bg-[#F43F5E]/10 border border-[#F43F5E]/20 rounded-[8px] p-3">
              <AlertCircle size={18} strokeWidth={1.5} className="shrink-0" />
              <div className="flex-1 text-left">
                <p>{error.message}</p>
                {typeof error.attemptsRemaining === 'number' && error.attemptsRemaining > 0 && (
                  <p className="text-xs mt-0.5">
                    {error.attemptsRemaining} attempt{error.attemptsRemaining !== 1 ? 's' : ''} remaining before lockout
                  </p>
                )}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={status === 'submitting' || !!error?.lockedUntil}
            className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {status === 'submitting'
              ? setupRequired
                ? 'Creating account…'
                : 'Signing in…'
              : setupRequired
              ? 'Create admin account'
              : 'Sign in to admin panel'}
          </button>
        </form>
    </div>
  )
}
