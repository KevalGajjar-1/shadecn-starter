import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react"
import { loginSuccess, logout } from "../slices/authSlice"

interface User {
  id: string
  email: string
  name: string
  role: "admin" | "user" | "viewer"
}

interface LoginRequest {
  email: string
  password: string
}

interface SignupRequest {
  name: string
  email: string
  password: string
}

interface AuthResponse {
  success: boolean
  user: User
  error?: string
}

interface ErrorResponse {
  error: string
}

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: "/api",
    credentials: "include",
  }),
  tagTypes: ["User"],
  endpoints: (build) => ({
    login: build.mutation<AuthResponse, LoginRequest>({
      query: (credentials) => ({
        url: "/login",
        method: "POST",
        body: credentials,
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          dispatch(loginSuccess(data.user))
        } catch {
          // Error handled in component
        }
      },
    }),
    signup: build.mutation<AuthResponse, SignupRequest>({
      query: (userData) => ({
        url: "/signup",
        method: "POST",
        body: userData,
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          dispatch(loginSuccess(data.user))
        } catch {
          // Error handled in component
        }
      },
    }),
    logout: build.mutation<void, void>({
      query: () => ({
        url: "/logout",
        method: "POST",
      }),
      async onQueryStarted(_, { dispatch }) {
        dispatch(logout())
      },
    }),
    getUser: build.query<User, void>({
      query: () => "/user",
      transformResponse: (response: { user: User }) => response.user,
      providesTags: ["User"],
    }),
  }),
})

export const {
  useLoginMutation,
  useSignupMutation,
  useLogoutMutation,
  useGetUserQuery,
} = api
