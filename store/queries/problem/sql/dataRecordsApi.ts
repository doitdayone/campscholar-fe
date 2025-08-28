import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react"

export interface TableSchema {
  name: string
  columns: {
    name: string
    type: string
    isPrimary: boolean
    isNullable: boolean
  }[]
}

interface DataRecordsRequest {
  problemId: string
  data: {
    tableName: string
    records: Record<string, any>[]
  }[]
}

export const dataRecordsApi = createApi({
  reducerPath: "dataRecordsApi",
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
  tagTypes: ["Tables"],
  endpoints: (builder) => ({
    getTables: builder.query<TableSchema[], string>({
      query: (problemId) => `/problems/${problemId}/tables`,
      providesTags: ["Tables"],
      // Dummy response for development
      transformResponse: (response: any) => {
        // In a real app, you'd return response.data or similar
        return [
          {
            name: "employees",
            columns: [
              { name: "employee_id", type: "INTEGER", isPrimary: true, isNullable: false },
              { name: "first_name", type: "VARCHAR(50)", isPrimary: false, isNullable: false },
              { name: "last_name", type: "VARCHAR(50)", isPrimary: false, isNullable: false },
              { name: "hire_date", type: "DATE", isPrimary: false, isNullable: true },
              { name: "department", type: "VARCHAR(50)", isPrimary: false, isNullable: true },
            ],
          },
          {
            name: "sales",
            columns: [
              { name: "sale_id", type: "INTEGER", isPrimary: true, isNullable: false },
              { name: "employee_id", type: "INTEGER", isPrimary: false, isNullable: false },
              { name: "sale_date", type: "DATE", isPrimary: false, isNullable: false },
              { name: "sale_amount", type: "DECIMAL(10,2)", isPrimary: false, isNullable: false },
              { name: "customer_id", type: "INTEGER", isPrimary: false, isNullable: true },
            ],
          },
        ]
      },
    }),
    manageDataRecords: builder.mutation<void, DataRecordsRequest>({
      query: (data) => ({
        url: `/problems/${data.problemId}/data-records`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Tables"],
    }),
  }),
})

export const { useGetTablesQuery, useManageDataRecordsMutation } = dataRecordsApi

