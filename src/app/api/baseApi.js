import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { clearSession, setSession } from '../../features/auth/authSlice'

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://localhost:5001/api'

const getCsrfTokenFromCookie = () => {
  if (typeof document === 'undefined') return null

  const value = document.cookie
    .split('; ')
    .find((row) => row.startsWith('XSRF-TOKEN='))
    ?.split('=')[1]

  return value ? decodeURIComponent(value) : null
}

const getRequestPath = (args) => {
  if (typeof args === 'string') return args
  return args?.url || ''
}

const isRefreshRequest = (args) => getRequestPath(args).includes('/auth/refresh-token')

let refreshPromise = null

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  credentials: 'include',
  prepareHeaders: (headers, { getState, arg }) => {
    const token = getState().auth.accessToken

    if (token && !isRefreshRequest(arg)) {
      headers.set('authorization', `Bearer ${token}`)
    }

    headers.set('x-requested-with', 'XMLHttpRequest')

    const csrfToken = getCsrfTokenFromCookie()
    if (csrfToken) headers.set('x-csrf-token', csrfToken)

    return headers
  },
})

const baseQueryWithReauth = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions)

  if (result.error?.status === 401 && !isRefreshRequest(args)) {
    if (!refreshPromise) {
      refreshPromise = rawBaseQuery(
        {
          url: '/auth/refresh-token',
          method: 'POST',
        },
        api,
        extraOptions,
      )
        .then((refreshResult) => {
          const refreshedToken = refreshResult?.data?.accessToken
          if (refreshedToken) {
            api.dispatch(
              setSession({
                accessToken: refreshedToken,
                user: refreshResult.data.user ?? api.getState().auth.user ?? null,
              }),
            )
            return true
          }

          api.dispatch(clearSession())
          return false
        })
        .catch(() => {
          api.dispatch(clearSession())
          return false
        })
        .finally(() => {
          refreshPromise = null
        })
    }

    const refreshSucceeded = await refreshPromise
    if (refreshSucceeded) {
      result = await rawBaseQuery(args, api, extraOptions)
    }
  }

  return result
}

export const baseApi = createApi({
  reducerPath: 'baseApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Role', 'Profile'],
  endpoints: () => ({}),
})
