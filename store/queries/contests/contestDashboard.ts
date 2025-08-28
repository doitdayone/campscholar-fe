import { baseApi } from "../base"

// Define generic API response shape
interface ApiResponse<T> {
  success: boolean
  message: string
  errorCode?: string
  errorDetails?: Array<{ code: string; message: string }>
  result: T
}

// Define the ContestAnalysisResponse type based on the provided interface
interface ContestAnalysisResponse {
  contest: {
    id: string
    name: string
    startTime: string
    endTime: string
    status: "ongoing" | "completed" | "upcoming"
    totalTeams: number
    totalParticipants: number
    totalSubmissions: number
    teamSize: number
    createdBy: {
      id: string
      name: string
    }
  }
  problems: Array<{
    id: string
    name: string
    difficulty: number
    fileName: string
    maxScore: number
    isPublic: boolean
    createdBy: {
      id: string
      name: string
    }
    lastUpdated: string
    type: "programming" | "sql"
  }> | null
  submissions: Array<{
    id: string
    problemId: string
    submittedBy: {
      id: string
      name: string
      avatar?: string
    }
    submittedAt: string
    status: "accepted" | "failed"
    passedTestCases: number
    totalTestCases: number
    score: number
    language: string
  }> | null
  teams: Array<{
    id: string
    name: string
    rank: number
    score: number
    problemsSolved: number
    submissionsCount: number
    members: Array<{
      id: string
      name: string
      isLeader: boolean
      avatar?: string
    }>
  }> | null
  statistics: {
    totalProblems: number
    solvedProblems: number
    averageScore: number
    highestScore: number
    totalSubmissions: number
    languagesUsed: Record<string, number>
  }
}

// Team member interface
interface TeamMember {
  id: string
  name: string
  isLeader: boolean
  avatar: string | null
}

// Problem status interface
interface ProblemStatus {
  id: string
  name: string
  status: "solved" | "partial" | "failed" | "not_attempted"
  score: number
  maxScore: number
  passedTestCases: number
  totalTestCases: number
  lastSubmittedBy: TeamMember | null
}

// Participant/Team interface for leaderboard
interface LeaderboardEntry {
  id: string
  rank: number
  teamSize: number
  name: string
  score: number
  problemsSolved: number
  totalProblems: number
  totalTime: string
  submissions: number
  members: TeamMember[]
  problemStatuses: ProblemStatus[]
}

// Leaderboard response interface
interface LeaderboardResponse {
  contestId: string
  teams: LeaderboardEntry[]
}

export const api = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // Get contest data endpoint
    getContestData: build.query<ContestAnalysisResponse, string>({
      queryFn: async () => {
        return {
          data: {
            contest: {
              id: "12345",
              name: "Mock Contest",
              startTime: "2025-04-01T12:00:00Z",
              endTime: "2025-04-02T12:00:00Z",
              status: "ongoing",
              totalTeams: 10,
              totalParticipants: 50,
              totalSubmissions: 200,
              teamSize: 3,
              createdBy: { id: "admin", name: "Contest Organizer" },
            },
            problems: [
              {
                id: "p1",
                name: "Problem A",
                difficulty: 2,
                fileName: "problem_a.txt",
                maxScore: 100,
                isPublic: true,
                createdBy: { id: "admin", name: "Contest Organizer" },
                lastUpdated: "2025-03-30T08:00:00Z",
                type: "programming",
              },
              {
                id: "p2",
                name: "Problem B",
                difficulty: 3,
                fileName: "problem_b.txt",
                maxScore: 150,
                isPublic: false,
                createdBy: { id: "admin", name: "Contest Organizer" },
                lastUpdated: "2025-03-30T09:00:00Z",
                type: "sql",
              },
            ],
            submissions: [],
            teams: [],
            statistics: {
              totalProblems: 2,
              solvedProblems: 1,
              averageScore: 60,
              highestScore: 150,
              totalSubmissions: 30,
              languagesUsed: { Python: 15, JavaScript: 10, Java: 5 },
            },
          },
        };
      },
    }),
    

    // Get leaderboard endpoint (works for both team and individual contests)
  }),
})

export const { useGetContestDataQuery } = api

