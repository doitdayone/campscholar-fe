import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react"

interface SqlEditorRequest {
  problemId: string
  sqlQuery: string
}

export const sqlEditorApi = createApi({
  reducerPath: "sqlEditorApi",
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
  endpoints: (builder) => ({
    sqlEditor: builder.mutation<void, SqlEditorRequest>({
      query: (data) => ({
        url: `/problems/${data.problemId}/sql`,
        method: "POST",
        body: { sqlQuery: data.sqlQuery },
      }),
    }),
    exportSql: builder.mutation<void, SqlEditorRequest>({
      query: (data) => ({
        url: `/problems/${data.problemId}/export-sql`,
        method: "POST",
        body: { sqlQuery: data.sqlQuery },
      }),
    }),
  }),
})

export const { useSqlEditorMutation, useExportSqlMutation } = sqlEditorApi

