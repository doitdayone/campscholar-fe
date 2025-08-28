import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react"

export interface Problem {
  id: string
  title: string
  difficulty: "Easy" | "Medium" | "Hard"
  categories: { id: string; name: string }[]
  isPublic: boolean
  sqlQuery?: string
  hasDataRecords?: boolean
}

export interface UpdateProblemRequest {
  id: string
  title: string
  difficulty: "Easy" | "Medium" | "Hard"
  categories: string[]
  isPublic: boolean
  sqlQuery?: string
}

export const problemApi = createApi({
  reducerPath: "problemApi",
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
  tagTypes: ["Problem"],
  endpoints: (builder) => ({
    getProblemById: builder.query<Problem, string>({
      query: (id) => `/problems/${id}`,
      providesTags: (result, error, id) => [{ type: "Problem", id }],
      // Dummy response for development
      transformResponse: (response: any, meta, arg) => {
        // In a real app, you'd return response.data or similar
        // This is just for demonstration
        return {
          id: arg,
          title: "Retrieve Top Performing Employees",
          difficulty: "Medium",
          categories: [
            { id: "joins", name: "Joins" },
            { id: "aggregates", name: "Aggregates" },
          ],
          isPublic: true,
          sqlQuery: `SELECT e.employee_id, e.first_name, e.last_name, 
COUNT(s.sale_id) as total_sales,
SUM(s.sale_amount) as sales_volume
FROM employees e
JOIN sales s ON e.employee_id = s.employee_id
WHERE s.sale_date BETWEEN '2023-01-01' AND '2023-12-31'
GROUP BY e.employee_id, e.first_name, e.last_name
ORDER BY sales_volume DESC
LIMIT 10;`,
          hasDataRecords: true,
        }
      },
    }),
    updateProblem: builder.mutation<Problem, UpdateProblemRequest>({
      query: (problem) => ({
        url: `/problems/${problem.id}`,
        method: "PUT",
        body: problem,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: "Problem", id }],
      // Dummy response for development
      transformResponse: (response: any, meta, arg) => {
        return {
          ...arg,
          categories: arg.categories.map((id) => ({ id, name: id })),
        }
      },
    }),
  }),
})

export const { useGetProblemByIdQuery, useUpdateProblemMutation } = problemApi

