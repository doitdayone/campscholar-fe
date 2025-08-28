"use client";
import { baseApi } from "../base";

import { endpointCategory } from "@/helpers/enpoints";

export interface Category {
  name: string;
  id: string;
}

export interface CategoryResponse {
  result: Category[];
  success: boolean;
  message: string;
  errorCode: null | string;
  errorDetails: null | string;
}

export const categoryAPI = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getCategory: build.query<CategoryResponse, void>({
      query: () => ({
        url: endpointCategory.GET_ALL_CATEGORY,
        method: "GET",
      }),
    }),
  }),
});

export const { useGetCategoryQuery } = categoryAPI;
