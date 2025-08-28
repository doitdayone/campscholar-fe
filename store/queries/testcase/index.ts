"use client";
import { baseApi } from "../base";

import { endpointTestcase } from "@/helpers/enpoints";

interface MainGenerateResponse {
  response: {
    status: number;
    problemId: string;
    problemContent: string;
  };
}

interface TestCaseSpec {
  name: string;
  input: string;
  output: string;
}

interface SpecGenerateResponse {
  response: {
    status: number;
    problemId: string;
    problemContent: TestCaseSpec[];
  };
}

export const testcaseAPI = baseApi.injectEndpoints({
  endpoints: (build) => ({
    createOrUpdateTestCase: build.mutation({
      query: (testcaseData) => ({
        url: endpointTestcase.CREATEORUPDATE_TESTCASE,
        method: "PUT",
        body: testcaseData,
      }),
    }),
    getTestCaseByProblemId: build.query({
      query: (problemId) => ({
        url: endpointTestcase.GET_TESTCASE_BY_PROBLEMID,
        method: "GET",
        params: { problemId },
      }),
    }),
    getAllTestCaseByProblemId: build.query({
      query: (problemId) => ({
        url: endpointTestcase.GET_ALL_TESTCASE_BY_PROBLEM,
        method: "GET",
        params: { problemId },
      }),
    }),
    deleteTestCaseById: build.mutation({
      query: (id: string) => ({
        url: endpointTestcase.DELETE_TESTCASE_BY_ID.replace("{id}", id),
        method: "DELETE",
      }),
    }),
    generateMainResource: build.mutation<
      any,
      { problemId: string; problemDescription?: string }
    >({
      query: ({ problemId, problemDescription }) => ({
        url: "api/testcases/generate-main-resource",
        method: "POST",
        body: {
          problemId,
          problemDescription: problemDescription,
        },
      }),
    }),
    generateTestCaseSpec: build.mutation<
      any,
      { problemId: string; problemDescription?: string; mainSolution?: string }
    >({
      query: ({ problemId, problemDescription, mainSolution }) => ({
        url: "api/testcases/generate-testcase-spec",
        method: "POST",
        body: {
          problemId,
          problemDescription: problemDescription,
          mainSolution,
        },
      }),
    }),
  }),
});

export const {
  useCreateOrUpdateTestCaseMutation,
  useGetTestCaseByProblemIdQuery,
  useGetAllTestCaseByProblemIdQuery,
  useDeleteTestCaseByIdMutation,
  useGenerateTestCaseSpecMutation,
  useGenerateMainResourceMutation,
} = testcaseAPI;
