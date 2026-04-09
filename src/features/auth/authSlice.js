import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  accessToken: null,
  user: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setSession: (state, action) => {
      state.accessToken = action.payload.accessToken ?? null
      state.user = action.payload.user ?? null
    },
    clearSession: (state) => {
      state.accessToken = null
      state.user = null
    },
  },
})

export const { setSession, clearSession } = authSlice.actions
export default authSlice.reducer
