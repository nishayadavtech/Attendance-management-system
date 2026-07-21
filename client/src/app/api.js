import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
    prepareHeaders: (headers, { getState }) => {
      const token = getState().auth?.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Attendance', 'Overtime', 'User'],
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    signup: builder.mutation({
      query: (user) => ({
        url: '/auth/signup',
        method: 'POST',
        body: user,
      }),
    }),
    getMe: builder.query({
      query: () => '/me',
    }),
    getAttendance: builder.query({
      query: () => '/attendance',
      providesTags: ['Attendance'],
    }),
    punchIn: builder.mutation({
      query: (data) => ({
        url: '/attendance/punch-in',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Attendance'],
    }),
    punchOut: builder.mutation({
      query: (id) => ({
        url: id ? `/attendance/punch-out/${id}` : '/attendance/punch-out',
        method: 'POST',
      }),
      invalidatesTags: ['Attendance'],
    }),
    requestOvertime: builder.mutation({
      query: (data) => ({
        url: '/overtime/request',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Attendance', 'Overtime'],
    }),
    getOvertimeRequests: builder.query({
      query: () => '/overtime',
      providesTags: ['Overtime'],
    }),
    updateOvertimeStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/overtime/${id}`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Attendance', 'Overtime'],
    }),
    verifyAttendance: builder.mutation({
      query: ({ id, status, remarks }) => ({
        url: `/attendance/verify/${id}`,
        method: 'PATCH',
        body: { status, remarks },
      }),
      invalidatesTags: ['Attendance'],
    }),
    getAllUsers: builder.query({
      query: () => '/users',
      providesTags: ['User'],
    }),
    updateUser: builder.mutation({
      query: ({ id, role, department }) => ({
        url: `/users/${id}`,
        method: 'PATCH',
        body: { role, department },
      }),
      invalidatesTags: ['User'],
    }),
    getReports: builder.query({
      query: (params) => {
        let queryString = '';
        if (params) {
          const parts = [];
          if (params.startDate) parts.push(`startDate=${params.startDate}`);
          if (params.endDate) parts.push(`endDate=${params.endDate}`);
          if (params.userId) parts.push(`userId=${params.userId}`);
          if (parts.length > 0) queryString = '?' + parts.join('&');
        }
        return `/reports${queryString}`;
      },
      providesTags: ['Attendance'],
    }),
  }),
});

export const {
  useLoginMutation,
  useSignupMutation,
  useGetMeQuery,
  useGetAttendanceQuery,
  usePunchInMutation,
  usePunchOutMutation,
  useRequestOvertimeMutation,
  useGetOvertimeRequestsQuery,
  useUpdateOvertimeStatusMutation,
  useVerifyAttendanceMutation,
  useGetAllUsersQuery,
  useUpdateUserMutation,
  useGetReportsQuery,
} = api;
