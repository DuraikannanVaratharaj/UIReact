import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useLocation, useNavigate } from 'react-router-dom'
import { useLoginMutation } from '../authApi'
import { useAppSelector } from '../../../app/hooks'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const accessToken = useAppSelector((state) => state.auth.accessToken)
  const [login, { isLoading, error }] = useLoginMutation()
  const [submitError, setSubmitError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
      rememberMe: true,
    },
  })

  useEffect(() => {
    if (accessToken) {
      navigate('/dashboard', { replace: true })
    }
  }, [accessToken, navigate])

  const onSubmit = async (values) => {
    const fromPath = location.state?.from || '/dashboard'
    try {
      setSubmitError('')
      await login(values).unwrap()
      navigate(fromPath, { replace: true })
    } catch (apiError) {
      setSubmitError(apiError?.data?.message || apiError?.data?.title || 'Invalid credentials.')
    }
  }

  const apiMessage = error?.data?.message || error?.data?.title || 'Invalid credentials.'

  return (
    <div className="auth-layout">
      <div className="auth-shell">
        <aside className="auth-hero">
          <p className="auth-pill">Enterprise Access</p>
          <h1>Secure role management in one place</h1>
          <p className="muted">
            Authenticate with JWT access tokens and refresh-token cookies to keep sessions safe and
            seamless.
          </p>
          <ul className="auth-points">
            <li>Role-based authorization</li>
            <li>Audit-friendly role operations</li>
            <li>Fast and reliable admin workflows</li>
          </ul>
        </aside>

        <div className="auth-card">
          <h2>Welcome back</h2>
          <p className="muted">Sign in to continue to your dashboard.</p>
          <form className="form-grid" onSubmit={handleSubmit(onSubmit)}>
            <label className="field">
              <span>Email</span>
              <input
                type="email"
                placeholder="name@company.com"
                autoComplete="email"
                {...register('email', { required: 'Email is required.' })}
              />
              {errors.email ? <small className="error">{errors.email.message}</small> : null}
            </label>

            <label className="field">
              <span>Password</span>
              <input
                type="password"
                placeholder="Enter password"
                autoComplete="current-password"
                {...register('password', { required: 'Password is required.' })}
              />
              {errors.password ? <small className="error">{errors.password.message}</small> : null}
            </label>

            <div className="auth-row">
              <label className="checkbox">
                <input type="checkbox" {...register('rememberMe')} />
                <span>Keep me signed in</span>
              </label>
              <button type="button" className="link-btn">
                Forgot password?
              </button>
            </div>

            {error || submitError ? (
              <div className="alert error">{submitError || apiMessage}</div>
            ) : null}

            <button type="submit" className="btn btn-primary" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
