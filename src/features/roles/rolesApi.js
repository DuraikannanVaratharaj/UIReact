import { baseApi } from '../../app/api/baseApi'

export const rolesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getRoles: builder.query({
      query: () => '/roles',
      providesTags: (result = []) => [
        'Role',
        ...result.map((role) => ({ type: 'Role', id: role.id })),
      ],
    }),
    createRole: builder.mutation({
      query: (payload) => ({
        url: '/roles',
        method: 'POST',
        body: payload,
      }),
      invalidatesTags: ['Role'],
    }),
    updateRole: builder.mutation({
      query: ({ id, ...payload }) => ({
        url: `/roles/${id}`,
        method: 'PUT',
        body: payload,
      }),
      invalidatesTags: (_, __, arg) => [{ type: 'Role', id: arg.id }],
    }),
    deleteRole: builder.mutation({
      query: (id) => ({
        url: `/roles/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Role'],
    }),
  }),
})

export const {
  useGetRolesQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
} = rolesApi
