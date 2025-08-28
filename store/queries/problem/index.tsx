"use client";

import { baseApi } from "../base";

import { endpointProblem } from "@/helpers/enpoints";
import {
  ObjectResponse,
  QueryListResultResponse,
  QueryRequest,
} from "@/types/query-model";
import { DifficultyLevel, ResolvedStatus } from "@/types/submitsion";

export interface Problem {
  id: string;
  name: string;
  difficultyLevel: DifficultyLevel;
  problemFileName: string;
  point: number;
  contestName: string | null;
  codeTemplate: string | "";
  categories: { name: string; id: string }[];
  updatedDate: string;
  resolvedStatus: ResolvedStatus;
  createdBy: string;
  type: string;
  isPublic: boolean;
  databaseState?: string;
  sqlCommand?: string;
  dataRecord?: string;
  sqlSolution?: string;
}

export interface ProblemAnalysis {
  myProblems: number;
  totalProblems: number;
  mostAttemptedCount: number;
  mostAttemptedProblem: string;
  activeStudents: number;
  activeStudentsGrowth: number;
  popularCategory: {
    name: string;
    id: string;
  };
  popularCategoryAttempt: number;
}

export interface ProblemDifficulty {
  easyPercentage: {
    percentage: number;
    numberOfItems: number;
  };
  mediumPercentage: {
    percentage: number;
    numberOfItems: number;
  };
  hardPercentage: {
    percentage: number;
    numberOfItems: number;
  };
}

export interface ProblemTrend {
  date: string;
  day: string;
  attempts: number;
}

export interface ProblemAssignable {
  id: string;
  name: string;
  difficultyLevel: string;
  categories: { name: string; id: string }[];
  type: string;
}

export interface ContestProblemExamMode {
  id: string;
  name: string;
  createdBy: string;
  difficulty: "Easy" | "Medium" | "Hard";
  point: number;
  resolvedStatus: string;
  type: "SQL" | "PROGRAMMING_LANGUAGE";
  submission: any;
}

export interface GetProblemsByContestResponse {
  result: ContestProblemExamMode[];
  success: boolean;
  message: string;
  errorCode: string | null;
  errorDetails: any;
}

export const problemAPI = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getProblemById: build.query<ObjectResponse<Problem>, string>({
      query: (id: string) =>
        endpointProblem.GET_PROBLEM_BY_ID.replace("{id}", id),
    }),
    getAllProblems: build.query<QueryListResultResponse<Problem>, QueryRequest>(
      {
        query: (params) => {
          const queryParams = new URLSearchParams();

          queryParams.append("pageSize", params.pageSize.toString());
          queryParams.append("pageIndex", (params.pageIndex + 1).toString());
          if (params.globalFilter)
            queryParams.append("globalFilter", params.globalFilter);

          if (params.sorting.length > 0) {
            queryParams.append("sortField", params.sorting[0].id);
            queryParams.append(
              "Asc",
              params.sorting[0].desc ? "false" : "true",
            );
          }

          params.filters.forEach((filter: any) => {
            if (filter.id === "resolvedStatus") {
              if (Array.isArray(filter.value)) {
                filter.value.forEach((val: string) => {
                  queryParams.append(`Filter.Status`, val);
                });
              } else {
                queryParams.append(`Filter.Status`, filter?.value);
              }
            } else {
              if (Array.isArray(filter.value)) {
                filter.value.forEach((val: string) => {
                  queryParams.append(`Filter.${filter.id}`, val);
                });
              } else {
                queryParams.append(`Filter.${filter.id}`, filter?.value);
              }
            }
          });

          return {
            url: `${endpointProblem.GET_ALL_PROBLEMS}?${queryParams.toString()}`,
          };
        },
      },
    ),

    deleteProblemById: build.mutation({
      query: (id: string) => ({
        url: endpointProblem.DELETE_PROBLEM.replace("{id}", id),
        method: "DELETE",
      }),
    }),

    updateProblem: build.mutation({
      query: (problemData) => ({
        url: endpointProblem.CREATE_OR_UPDATE_PROBLEM,
        method: "PUT",
        body: problemData,
      }),
    }),
    getProblemAnalysis: build.query<{ result: ProblemAnalysis }, string>({
      query: (instructorId) => ({
        url: "api/problems/problem-analysis",
        method: "GET",
        params: { authorId: instructorId },
      }),
    }),
    getProblemDifficultyAnalysis: build.query<
      { result: ProblemDifficulty },
      string
    >({
      query: (instructorId) => ({
        url: "api/problems/problem-difficult-analysis",
        method: "GET",
        params: { authorId: instructorId },
      }),
    }),
    getProblemTrendAnalysis: build.query<{ result: ProblemTrend[] }, string>({
      query: (instructorId) => ({
        url: "api/problems/problem-trend-analysis",
        method: "GET",
        params: { authorId: instructorId },
      }),
    }),
    updateProblemField: build.mutation({
      query: ({ problemId, databaseState, dataRecord }) => ({
        url: endpointProblem.CREATE_OR_UPDATE_PROBLEM,
        method: "PUT",
        body: {
          id: problemId,
          ...(databaseState !== undefined && {
            databaseState,
            sqlCommand: null,
          }),
          ...(dataRecord !== undefined && { dataRecord }),
        },
      }),
    }),
    createSchemaResource: build.mutation({
      query: ({ problemId, sqlRaw }) => ({
        url: endpointProblem.CREATE_SQL_RESOURCE,
        method: "POST",
        body: {
          problemId,
          sqlRaw,
        },
      }),
    }),

    insertDataResource: build.mutation({
      query: ({ problemId, sqlRaw }) => ({
        url: endpointProblem.CREATE_SQL_RECORD,
        method: "POST",
        body: {
          problemId,
          sqlRaw,
        },
      }),
    }),
    getProblemAssignableTopic: build.query<
      { result: { items: ProblemAssignable[]; total: number } },
      {
        topicId: string;
        skip?: number;
        pageIndex?: number;
        pageSize?: number;
        filterName?: string;
      }
    >({
      query: ({ topicId, skip, pageIndex, pageSize, filterName }) => {
        const params = new URLSearchParams();

        if (skip !== undefined) params.append("skip", skip.toString());
        if (pageIndex !== undefined)
          params.append("pageIndex", pageIndex.toString());
        if (pageSize !== undefined)
          params.append("pageSize", pageSize.toString());
        if (filterName) params.append("Filter.Name", filterName);
        return {
          url: `${endpointProblem.GET_ALL_PROBLEM_ASSIGNABLE_Topic.replace("topicId", topicId)}?${params.toString()}`,
          method: "GET",
        };
      },
    }),
    getProblemAssignableContest: build.query<
      { result: { items: ProblemAssignable[]; total: number } },
      {
        contestId: string;
        skip?: number;
        pageIndex?: number;
        pageSize?: number;
        filterName?: string;
      }
    >({
      query: ({ contestId, skip, pageIndex, pageSize, filterName }) => {
        const params = new URLSearchParams();

        if (skip !== undefined) params.append("skip", skip.toString());
        if (pageIndex !== undefined)
          params.append("pageIndex", pageIndex.toString());
        if (pageSize !== undefined)
          params.append("pageSize", pageSize.toString());
        if (filterName) params.append("Filter.Name", filterName);
        return {
          url: `${endpointProblem.GET_ALL_PROBLEM_ASSIGNABLE_CONTEST.replace("contestId", contestId)}?${params.toString()}`,
          method: "GET",
        };
      },
    }),
    getProblemsByContestExamMode: build.query<
      GetProblemsByContestResponse,
      { contestId: string; teamId: string }
    >({
      query: ({ contestId, teamId }) => ({
        url: endpointProblem.GET_ALL_PROBLEM_EXAMMODE.replace("{contestId}", contestId),
        method: "GET",
        params: {
          teamId,
        },
      }),
    }),
  }),
});

export const {
  useUpdateProblemFieldMutation,
  useGetProblemByIdQuery,
  useGetAllProblemsQuery,
  useDeleteProblemByIdMutation,
  useUpdateProblemMutation,
  useGetProblemAnalysisQuery,
  useGetProblemDifficultyAnalysisQuery,
  useGetProblemTrendAnalysisQuery,
  useCreateSchemaResourceMutation,
  useInsertDataResourceMutation,
  useGetProblemAssignableTopicQuery,
  useGetProblemAssignableContestQuery,
  useGetProblemsByContestExamModeQuery,
} = problemAPI;
