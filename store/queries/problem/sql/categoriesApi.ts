import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react"

interface Category {
  id: string
  name: string
}

interface CreateCategoryRequest {
  name: string
}

export const categoriesApi = createApi({
  reducerPath: "categoriesApi",
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
  tagTypes: ["Categories"],
  endpoints: (builder) => ({
    getCategories: builder.query<Category[], void>({
      query: () => "/categories",
      providesTags: ["Categories"],
      // Dummy response for development
      transformResponse: () => {
        return [
          { id: "joins", name: "Joins" },
          { id: "aggregates", name: "Aggregates" },
          { id: "subqueries", name: "Subqueries" },
          { id: "window-functions", name: "Window Functions" },
          { id: "indexes", name: "Indexes" },
          { id: "transactions", name: "Transactions" },
          { id: "views", name: "Views" },
          { id: "triggers", name: "Triggers" },
        ]
      },
    }),
    createCategory: builder.mutation<Category, CreateCategoryRequest>({
      query: (category) => ({
        url: "/categories",
        method: "POST",
        body: category,
      }),
      invalidatesTags: ["Categories"],
      // Dummy response for development
      transformResponse: (response: any, meta, arg) => {
        return {
          id: arg.name.toLowerCase().replace(/\s+/g, "-"),
          name: arg.name,
        }
      },
    }),
  }),
})

export const { useGetCategoriesQuery, useCreateCategoryMutation } = categoriesApi

