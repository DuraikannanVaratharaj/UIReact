import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../../app/hooks'
import { clearSession, setSession } from '../authSlice'
import { API_BASE_URL } from '../../../app/api/baseApi'

export default function ProtectedRoute({ allowedRoles = [] }) {
  const dispatch = useAppDispatch()
  const location = useLocation()
  const { accessToken, user } = useAppSelector((state) => state.auth)
  const [checkingSession, setCheckingSession] = useState(!accessToken)
  const userRoles = user?.roles || []

  useEffect(() => {
    let isMounted = true

    const tryRestoreSession = async () => {
      if (accessToken) {
        if (isMounted) setCheckingSession(false)
        return
      }

      if (isMounted) setCheckingSession(true)

      try {
        const response = await fetch(`${API_BASE_URL}/auth/refresh-token`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'x-requested-with': 'XMLHttpRequest',
          },
        })

        if (!response.ok) throw new Error('Refresh failed')

        const data = await response.json()
        if (!data?.accessToken) throw new Error('Access token missing')

        if (isMounted) {
          dispatch(setSession({ accessToken: data.accessToken, user: data.user ?? null }))
        }
      } catch {
        if (isMounted) dispatch(clearSession())
      } finally {
        if (isMounted) setCheckingSession(false)
      }
    }

    tryRestoreSession()

    return () => {
      isMounted = false
    }
  }, [accessToken, dispatch])

  if (checkingSession) {
    return <div className="auth-layout">Checking session...</div>
  }

  if (!accessToken) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (allowedRoles.length > 0 && !allowedRoles.some((role) => userRoles.includes(role))) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
