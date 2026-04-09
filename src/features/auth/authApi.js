import { baseApi } from '../../app/api/baseApi'
import { clearSession, setSession } from './authSlice'

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (payload) => ({
        url: '/auth/login',
        method: 'POST',
        body: payload,
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          dispatch(setSession({ accessToken: data.accessToken, user: data.user }))
        } catch {
          dispatch(clearSession())
        }
      },
    }),
    getProfile: builder.query({
      query: () => '/auth/me',
      providesTags: ['Profile'],
    }),
    logout: builder.mutation({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled
        } finally {
          dispatch(clearSession())
        }
      },
    }),
  }),
})

export const { useLoginMutation, useGetProfileQuery, useLogoutMutation } = authApi
