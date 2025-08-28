"use client";

import { endpointContest } from "@/helpers/enpoints";
import { baseApi } from "../base";

// Define the ContestAnalysisResponse type based on the provided interface
interface ContestAnalysisResponse {
  contest: {
    id: string;
    name: string;
    startTime: string;
    endTime: string;
    status: "ongoing" | "completed" | "upcoming";
    totalTeams: number;
    totalParticipants: number;
    totalSubmissions: number;
    teamSize: number;
    createdBy: {
      id: string;
      name: string;
      avatar: string | null;
    };
  };
  problems?: Array<{
    id: string;
    name: string;
    difficulty: number;
    fileName: string;
    maxScore: number;
    isPublic: boolean;
    createdBy: string;
    lastUpdated: string;
    type: "programming_language" | "sql";
  }>;
  submissions?: Array<{
    id: string;
    problemId: string;
    submittedBy: {
      id: string;
      name: string;
      avatar: string | null;
    };
    submittedAt: string;
    status: "accepted" | "failed";
    passedTestCases: number;
    totalTestCases: number;
    score: number;
    language: string;
  }>;
  teams?: Array<{
    id: string;
    name: string;
    rank: number;
    score: number;
    problemsSolved: number;
    submissionsCount: number;
    members: Array<{
      id: string;
      name: string;
      isLeader: boolean;
      avatar: string | null;
    }>;
  }>;
  statistics: {
    totalProblems: number;
    solvedProblems: number;
    averageScore: number;
    highestScore: number;
    totalSubmissions: number;
    languagesUsed: Record<string, number>;
  };
}

// Team member interface
interface TeamMember {
  id: string;
  name: string;
  isLeader: boolean;
  avatar: string | null;
}

// Problem status interface
interface ProblemStatus {
  id: string;
  name: string;
  status: "solved" | "partial" | "failed" | "not_attempted";
  score: number;
  maxScore: number;
  passedTestCases: number;
  totalTestCases: number;
  lastSubmittedBy: TeamMember | null;
}

// Participant/Team interface for leaderboard
interface LeaderboardEntry {
  id: string;
  rank: number;
  teamSize: number;
  name: string;
  score: number;
  problemsSolved: number;
  totalProblems: number;
  totalTime: string;
  submissions: number;
  members: TeamMember[];
  problemStatuses: ProblemStatus[];
}

// Leaderboard response interface
interface LeaderboardResponse {
  contestId: string;
  teams: LeaderboardEntry[];
}

export const contestAPI = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getContestById: build.query({
      query: (id: string) =>
        endpointContest.GET_CONTEST_BY_ID.replace("{id}", id),
    }),

    getAllContests: build.query({
      query: ({
        pageSize = 10,
        pageIndex = 0,
        searchTerm = "",
        contestStatus = "",
        sortField = "StartTime",
        asc = false,
        includeClosed = false,
      }) => {
        const queryParams = new URLSearchParams({
          PageSize: pageSize.toString(),
          PageIndex: pageIndex.toString(),
          SortField: sortField,
          Asc: asc.toString(),
        });
        if (!includeClosed) {
          queryParams.append("ContestFilter.StatusNotEqual", "Closed");
        }
        if (contestStatus) {
          queryParams.append("ContestFilter.StatusEqual", contestStatus);
        }
        if (searchTerm) {
          queryParams.append("ContestFilter.Name", searchTerm);
        }
        return `${endpointContest.GET_ALL_CONTESTS}?${queryParams.toString()}`;
      },
    }),

    deleteContestById: build.mutation({
      query: (id: string) => ({
        url: endpointContest.DELETE_CONTEST.replace("{id}", id),
        method: "DELETE",
      }),
    }),

    createOrUpdateContest: build.mutation({
      query: (contestData) => ({
        url: endpointContest.CREATE_OR_UPDATE_CONTEST,
        method: "PUT",
        body: contestData,
      }),
    }),

    importProblems: build.mutation<
      { success: boolean },
      { contestId: string; problems: { id: string; point: number }[] }
    >({
      query: ({ contestId, problems }) => ({
        url: endpointContest.IMPORT_PROBLEMS_CONTEST.replace(
          "{contestId}",
          contestId,
        ),
        method: "POST",
        body: { problems },
      }),
    }),
    removeProblemFromContest: build.mutation<
      { success: boolean },
      { contestId: string; problemId: string }
    >({
      query: ({ contestId, problemId }) => {
        const url = endpointContest.REMOVE_PROBLEM_FROM_CONTEST.replace(
          "{contestId}",
          contestId,
        );
        return {
          url: `${url}?problemId=${problemId}`,
          method: "DELETE",
        };
      },
    }),
    getLeaderboardContest: build.query<LeaderboardResponse, string>({
      query: (id) => ({
        url: endpointContest.GET_LEADERBOARD.replace("{id}", id),
        method: "GET",
      }),
      transformResponse: (response: any) => {
        if (response?.contestId && response?.teams) {
          return response;
        }

        if (response?.result?.contestId && response?.result?.teams) {
          return response.result;
        }

        return { contestId: "unknown", teams: [] };
      },
    }),
    getContestAnalysis: build.query<ContestAnalysisResponse, string>({
      query: (id) => ({
        url: endpointContest.GET_ANALYSIS.replace("{id}", id),
        method: "GET",
      }),
      transformResponse: (response: any) => {
        if (response?.contest?.id) {
          return response;
        }

        if (response?.result?.contest?.id) {
          return response.result;
        }

        // Return a properly structured empty response
        return {
          contest: {
            id: "unknown",
            name: "",
            startTime: "",
            endTime: "",
            status: "upcoming",
            totalTeams: 0,
            totalParticipants: 0,
            totalSubmissions: 0,
            teamSize: 0,
            createdBy: {
              id: "",
              name: "",
              avatar: null,
            },
          },
          statistics: {
            totalProblems: 0,
            solvedProblems: 0,
            averageScore: 0,
            highestScore: 0,
            totalSubmissions: 0,
            languagesUsed: {},
          },
        };
      },
    }),
    getContestRole: build.query<number, string>({
      query: (id) => ({
        url: endpointContest.GET_ROLE.replace("{id}", id),
        method: "GET",
      }),
      transformResponse: (response: any) => {
        if (response?.role !== undefined && response?.role !== null) {
          return response.role;
        }
        return undefined;
      },
    }),
  }),
});

export const {
  useGetContestByIdQuery,
  useGetAllContestsQuery,
  useDeleteContestByIdMutation,
  useCreateOrUpdateContestMutation,
  useImportProblemsMutation,
  useRemoveProblemFromContestMutation,
  useGetLeaderboardContestQuery,
  useGetContestAnalysisQuery,
  useGetContestRoleQuery,
} = contestAPI;
