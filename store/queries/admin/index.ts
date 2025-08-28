import { endpointAdmin } from "@/helpers/enpoints";
import { constants } from "@/settings";
import { QueryListResultResponse } from "@/types/query-model";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import Cookies from "js-cookie";
import { baseApi } from "../base";

export type AccountResponse = {
  id: string;
  name: string;
  code: string;
  email: string;
  role: string;
  isDeleted: boolean;
};

export const adminAPI = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // 🔍 Get All Accounts
    getAllAccounts: build.query<
      QueryListResultResponse<AccountResponse>,
      {
        pageSize?: number;
        pageIndex?: number;
        filter?: string;
        sortField?: string;
        asc?: boolean;
        accountFilter?: any;
      }
    >({
      query: ({
        pageSize = 10,
        pageIndex = 0,
        filter = "",
        sortField = "",
        asc = true,
        accountFilter = {},
      }) => {
        const queryParams = new URLSearchParams({
          PageSize: pageSize.toString(),
          PageIndex: pageIndex.toString(),
          Filter: filter,
          SortField: sortField,
          Asc: asc.toString(),
        });

        if (accountFilter.name)
          queryParams.append("AccountFilter.Name", accountFilter.name);

        if (accountFilter.code)
          queryParams.append("AccountFilter.Code", accountFilter.code);

        if (accountFilter.email)
          queryParams.append("AccountFilter.Email", accountFilter.email);

        if (accountFilter.isDeleted !== undefined)
          queryParams.append(
            "AccountFilter.IsDeleted",
            accountFilter.isDeleted.toString(),
          );

        return `${endpointAdmin.GET_ALL_ACCOUNTS}?${queryParams.toString()}`;
      },
    }),

    // ❌ Soft Delete (Deactivate) Account
    deleteAccount: build.mutation({
      query: (body) => ({
        url: endpointAdmin.DELETE_ACCOUNT,
        method: "PUT",
        body,
      }),
    }),

    // ♻️ Restore Account
    restoreAccount: build.mutation({
      query: (body) => ({
        url: endpointAdmin.RESTORE_ACCOUNT,
        method: "PUT",
        body,
      }),
    }),

    createAccount: build.mutation({
      query: (body) => ({
        url: endpointAdmin.CREATE_ACCOUNT,
        method: "POST",
        body,
      }),
    }),
    getTotalUsers: build.query<number, void>({
      query: () => endpointAdmin.GET_TOTAL_USERS,
      transformResponse: (res: { result: number }) => res.result,
    }),
    getTotalSubmissions: build.query<number, void>({
      query: () => endpointAdmin.GET_TOTAL_SUBMISSIONS,
      transformResponse: (res: { result: number }) => res.result,
    }),
    getTotalContests: build.query<number, void>({
      query: () => endpointAdmin.GET_TOTAL_CONTESTS,
      transformResponse: (res: { result: number }) => res.result,
    }),
    getTotalClassrooms: build.query<number, void>({
      query: () => endpointAdmin.GET_TOTAL_CLASSROOMS,
      transformResponse: (res: { result: number }) => res.result,
    }),
    getContestOverview: build.query({
      query: (year: number) => ({
        url: `${endpointAdmin.CONTEST_OVERVIEW}?year=${year}`,
        method: "GET",
      }),
    }),
    getUserActivity: build.query<
      {
        result: {
          dailyActiveUsers: { date: string; count: number }[];
          submissions: { date: string; count: number }[];
        };
      },
      { from: string; to: string }
    >({
      query: ({ from, to }) =>
        `${endpointAdmin.USER_ACTIVITY}?from=${from}&to=${to}`,
    }),
    getLanguageInsights: build.query<
      { name: string; value: number }[], // hoặc dùng StatisticResponse[]
      { from: string; to: string }
    >({
      query: ({ from, to }) =>
        `${endpointAdmin.LANGUAGE_INSIGHTS}?from=${from}&to=${to}`,
      transformResponse: (response: { result: any[] }) => response.result,
    }),

    getDifficultyInsights: build.query<
      { name: string; value: number }[],
      { from: string; to: string }
    >({
      query: ({ from, to }) =>
        `${endpointAdmin.DIFFICULTY_INSIGHTS}?from=${from}&to=${to}`,
      transformResponse: (response: { result: any[] }) => response.result,
    }),
    getTopInstructors: build.query<
      TopInstructorResponse[],
      { from: string; to: string }
    >({
      query: ({ from, to }) =>
        `${endpointAdmin.TOP_INSTRUCTORS}?from=${from}&to=${to}`,
      transformResponse: (response: { result: TopInstructorResponse[] }) => {
        return response.result;
      },
    }),
  }),
});

export const adminfileApi = createApi({
  reducerPath: "adminfileApi",
  baseQuery: fetchBaseQuery({
    baseUrl: constants.API_SERVER,
    prepareHeaders: (headers) => {
      const accessToken = Cookies.get("_access_token");
      if (accessToken) {
        headers.set("Authorization", `Bearer ${accessToken}`);
      }
      return headers;
    },
  }),
  endpoints: (builder) => ({
    createUsersFromExcel: builder.mutation({
      query: (file: File) => {
        const formData = new FormData();
        formData.append("file", file);
        return {
          url: endpointAdmin.REGISTER_AUTO_EXCEL,
          method: "POST",
          body: formData,
          flashError: true,
        };
      },
    }),
  }),
});
export interface TopInstructorResponse {
  id: string;
  name: string;
  problemsCreated: number;
  contestsOrganized: number;
  classesManaged: number;
}

export const {
  useGetAllAccountsQuery,
  useDeleteAccountMutation,
  useRestoreAccountMutation,
  useCreateAccountMutation,
  useGetTotalUsersQuery,
  useGetTotalSubmissionsQuery,
  useGetTotalContestsQuery,
  useGetTotalClassroomsQuery,
  useGetContestOverviewQuery,
  useGetUserActivityQuery,
  useGetLanguageInsightsQuery,
  useGetDifficultyInsightsQuery,
  useGetTopInstructorsQuery,
} = adminAPI;

export const { useCreateUsersFromExcelMutation } = adminfileApi;
