"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/core/common/avatar"
import { Badge } from "@/components/core/common/badge"
import { Button } from "@/components/core/common/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/core/common/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/core/common/dropdown-menu"
import { Input } from "@/components/core/common/input"
import { Progress } from "@/components/core/common/progress"
import { Skeleton } from "@/components/core/common/skeleton"
import { motion } from "framer-motion"
import { AlertCircle, CheckCheck, CheckCircle2, ChevronDown, Code, Eye, FileCode, Filter, Info, Search, XCircle } from 'lucide-react'
import { Key, useState } from "react"
import { UserRole } from "."
import { useGetContestRoleQuery } from "@/store/queries/contest"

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
    };
  };
  problems: Array<{
    id: string;
    name: string;
    difficulty: number;
    fileName: string;
    maxScore: number;
    isPublic: boolean;
    createdBy: {
      id: string;
      name: string;
    };
    lastUpdated: string;
    type: "programming" | "sql";
  }> | null;
  submissions: Array<{
    id: string;
    problemId: string;
    submittedBy: {
      id: string;
      name: string;
      avatar?: string;
    };
    submittedAt: string;
    status: "accepted" | "failed";
    passedTestCases: number;
    totalTestCases: number;
    score: number;
    language: string;
  }> | null;
  teams: Array<{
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
      avatar?: string;
    }>;
  }> | null;
  statistics: {
    totalProblems: number;
    solvedProblems: number;
    averageScore: number;
    highestScore: number;
    totalSubmissions: number;
    languagesUsed: Record<string, number>;
  };
}

// Mock function for getting contest data
const useGetContestDataQuery = (contestId: string) => {
  return { 
    data: undefined as ContestAnalysisResponse | undefined, 
    isLoading: false 
  }
}

export default function ContestProblems({ contestId }: { contestId: string }) {
  const { data: contestData, isLoading } = useGetContestDataQuery(contestId)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedDifficulty, setSelectedDifficulty] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<"card" | "table">("table")

  if (isLoading) {
    return <Skeleton className="w-full h-96" />
  }

  if (!contestData || !contestData.problems) {
    return (
      <div className="rounded-md border p-8 text-center">
        <AlertCircle className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
        <h3 className="mb-1 text-lg font-medium">No Problems Available</h3>
        <p className="text-muted-foreground">There are no problems available for this contest.</p>
      </div>
    )
  }

  const { data: contestRole, error: errorContestRole, isLoading: isLoadingContestRole } = useGetContestRoleQuery(contestId)

  const [activeTab, setActiveTab] = useState("overview")

  // Determine user role (simplified for this example)
  const userRole: UserRole =
  
    contestRole == 0
      ? "instructor"
      : contestData.submissions && contestData.submissions.length > 0
        ? "participant"
        : "spectator"

  // Determine if it's a team contest based on teamSize
  const isTeamContest = contestData.contest.teamSize > 1

  // Map problems to the expected format for the UI
  const problems = contestData.problems.map((problem) => ({
    id: problem.id,
    name: problem.name,
    difficultyLevel: problem.difficulty,
    point: problem.maxScore,
    topicName: problem.type,
    solvedCount: 0, // This would come from statistics in a real implementation
    successRate: 0, // This would come from statistics in a real implementation
  }))

  // Create a mapping of problem submissions for easy lookup
  const userSubmissions: Record<string, any[]> = {}
  if (contestData.submissions) {
    contestData.submissions.forEach((submission) => {
      if (!userSubmissions[submission.problemId]) {
        userSubmissions[submission.problemId] = []
      }
      userSubmissions[submission.problemId].push({
        ...submission,
        maxScore: problems.find((p) => p.id === submission.problemId)?.point || 100,
        isLatest: true, // Assuming the API returns submissions in chronological order
      })
    })
  }

  const filteredProblems = problems.filter((problem) => {
    const matchesSearch = problem.name.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesDifficulty =
      selectedDifficulty === null ||
      (selectedDifficulty === "easy" && problem.difficultyLevel <= 1) ||
      (selectedDifficulty === "medium" && problem.difficultyLevel === 2) ||
      (selectedDifficulty === "hard" && problem.difficultyLevel >= 3)

    return matchesSearch && matchesDifficulty
  })

  const getDifficultyLabel = (level: number) => {
    if (level <= 1) return "Easy"
    if (level === 2) return "Medium"
    return "Hard"
  }

  const getDifficultyColor = (level: number) => {
    if (level <= 1) return "bg-green-500"
    if (level === 2) return "bg-amber-500"
    return "bg-red-500"
  }

  const getDifficultyBadge = (level: number) => {
    if (level <= 1) return "text-green-700 bg-green-100 hover:bg-green-200 dark:text-green-400 dark:bg-green-900/30"
    if (level === 2) return "text-amber-700 bg-amber-100 hover:bg-amber-200 dark:text-amber-400 dark:bg-amber-900/30"
    return "text-red-700 bg-red-100 hover:bg-red-200 dark:text-red-400 dark:bg-red-900/30"
  }

  const getSubmissionStatusColor = (status: string) => {
    if (status === "accepted") return "text-green-500"
    return "text-red-500"
  }

  const getSubmissionStatusBg = (status: string) => {
    if (status === "accepted") return "bg-green-50 dark:bg-green-900/20"
    return "bg-red-50 dark:bg-red-900/20"
  }

  const getSubmissionStatusIcon = (status: string) => {
    if (status === "accepted") return <CheckCheck className="h-4 w-4 text-green-500" />
    return <XCircle className="h-4 w-4 text-red-500" />
  }

  // Render problem card with submission details if available
  const renderProblemCard = (problem: any) => {
    const submissions = userSubmissions[problem.id] || []
    const latestSubmission = submissions.find((sub: any) => sub.isLatest)

    return (
      <Card className="flex h-full flex-col overflow-hidden transition-all duration-200 hover:shadow-md">
        <div className={`h-1.5 ${getDifficultyColor(problem.difficultyLevel)}`}></div>
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <CardTitle className="text-lg">{problem.name}</CardTitle>
            <Badge className={getDifficultyBadge(problem.difficultyLevel)}>
              {getDifficultyLabel(problem.difficultyLevel)}
            </Badge>
          </div>
          <CardDescription className="flex items-center gap-2">
            <span>{problem.topicName}</span>
            <span>•</span>
            <span>{problem.point} points</span>
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-1 flex-col pb-4">
          {/* Teacher statistics */}
          {userRole === "instructor" && (
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="flex items-center">
                <CheckCircle2 className="mr-1 h-4 w-4 text-green-500" />
                Solved by {problem.solvedCount || 0} participants
              </span>
              <span>{problem.successRate || 0}% success rate</span>
            </div>
          )}

          {/* Participant submission details */}
          {userRole === "participant" && latestSubmission && (
            <div className="mb-4 mt-2">
              <div
                className={`rounded-md p-3 ${getSubmissionStatusBg(latestSubmission.status)} border border-${latestSubmission.status === "accepted" ? "green" : "red"}-200 dark:border-${latestSubmission.status === "accepted" ? "green" : "red"}-800`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center">
                    {getSubmissionStatusIcon(latestSubmission.status)}
                    <span className={`ml-1.5 font-medium ${getSubmissionStatusColor(latestSubmission.status)}`}>
                      {latestSubmission.status === "accepted" ? "Accepted" : "Failed"}
                    </span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {latestSubmission.score} / {latestSubmission.maxScore} points
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span>Test Cases</span>
                    <span>
                      {latestSubmission.passedTestCases} / {latestSubmission.totalTestCases} passed
                    </span>
                  </div>
                  <Progress
                    value={(latestSubmission.passedTestCases / latestSubmission.totalTestCases) * 100}
                    className="h-1.5"
                  />
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center">
                    <FileCode className="mr-1 h-3.5 w-3.5" />
                    <span>{latestSubmission.language}</span>
                  </div>
                  <div className="flex items-center">
                    <Avatar className="mr-1 h-4 w-4">
                      <AvatarImage src={latestSubmission.submittedBy.avatar} />
                      <AvatarFallback name={latestSubmission.submittedBy.name}>{latestSubmission.submittedBy.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span>
                      {latestSubmission.submittedBy.name} •{" "}
                      {new Date(latestSubmission.submittedAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="mt-auto pt-3">
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex-1">
                <Eye className="mr-1.5 h-4 w-4" />
                View
              </Button>
              <Button variant="default" size="sm" className="flex-1">
                <Code className="mr-1.5 h-4 w-4" />
                Solve
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Render problem table row
  const renderProblemTableRow = (problem: any, index: number) => {
    const submissions = userSubmissions[problem.id] || []
    const latestSubmission = submissions.find((sub) => sub.isLatest)

    return (
      <tr key={problem.id} className="border-b transition-colors hover:bg-muted/50">
        <td className="px-4 py-3">
          <div className="flex items-center">
            <div className={`h-2 w-2 rounded-full ${getDifficultyColor(problem.difficultyLevel)} mr-3`}></div>
            <div>
              <div className="font-medium">{problem.name}</div>
              <div className="text-xs text-muted-foreground">{problem.topicName}</div>
            </div>
          </div>
        </td>
        <td className="px-4 py-3">
          <Badge className={getDifficultyBadge(problem.difficultyLevel)}>
            {getDifficultyLabel(problem.difficultyLevel)}
          </Badge>
        </td>
        <td className="px-4 py-3 text-center">{problem.point}</td>

        {userRole === "participant" && (
          <td className="px-4 py-3">
            {latestSubmission ? (
              <div className="flex items-center">
                {getSubmissionStatusIcon(latestSubmission.status)}
                <div className="ml-2">
                  <div className={`text-sm font-medium ${getSubmissionStatusColor(latestSubmission.status)}`}>
                    {latestSubmission.passedTestCases} / {latestSubmission.totalTestCases}
                  </div>
                  <div className="text-xs text-muted-foreground">{latestSubmission.score} pts</div>
                </div>
              </div>
            ) : (
              <span className="text-sm text-muted-foreground">Not attempted</span>
            )}
          </td>
        )}

        {userRole === "instructor" && (
          <td className="px-4 py-3">
            <div className="flex items-center justify-center">
              <CheckCircle2 className="mr-1.5 h-4 w-4 text-green-500" />
              <span>{problem.solvedCount || 0}</span>
            </div>
          </td>
        )}

        <td className="px-4 py-3">
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm">
              <Eye className="h-4 w-4" />
            </Button>
            <Button variant="default" size="sm">
              <Code className="h-4 w-4" />
            </Button>
          </div>
        </td>
      </tr>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search problems..."
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Filter className="mr-1 h-4 w-4" />
                {selectedDifficulty
                  ? `${selectedDifficulty.charAt(0).toUpperCase() + selectedDifficulty.slice(1)}`
                  : "Difficulty"}
                <ChevronDown className="ml-1 h-3 w-3 opacity-70" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setSelectedDifficulty(null)}>All Difficulties</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setSelectedDifficulty("easy")}>Easy</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSelectedDifficulty("medium")}>Medium</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSelectedDifficulty("hard")}>Hard</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Card View */}
      {viewMode === "card" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredProblems.map((problem, index) => (
            <motion.div
              key={problem.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              {renderProblemCard(problem)}
            </motion.div>
          ))}

          {filteredProblems.length === 0 && (
            <div className="col-span-full rounded-md border p-8 text-center">
              <AlertCircle className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
              <h3 className="mb-1 text-lg font-medium">No Problems Found</h3>
              <p className="text-muted-foreground">No problems match your current search criteria.</p>
            </div>
          )}
        </div>
      )}

      {/* Table View */}
      {viewMode === "table" && (
        <div className="overflow-hidden rounded-md border">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Problem</th>
                <th className="px-4 py-3 text-left font-medium">Difficulty</th>
                <th className="px-4 py-3 text-center font-medium">Points</th>
                {userRole === "participant" && <th className="px-4 py-3 text-left font-medium">Status</th>}
                {userRole === "instructor" && <th className="px-4 py-3 text-center font-medium">Solved By</th>}
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProblems.map((problem, index) => renderProblemTableRow(problem, index))}

              {filteredProblems.length === 0 && (
                <tr>
                  <td
                    colSpan={userRole === "participant" || userRole === "instructor" ? 5 : 4}
                    className="py-8 text-center"
                  >
                    <AlertCircle className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
                    <h3 className="mb-1 text-lg font-medium">No Problems Found</h3>
                    <p className="text-muted-foreground">No problems match your current search criteria.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Submission Legend for Participants */}
      {userRole === "participant" && (
        <div className="rounded-md border bg-muted/30 p-4">
          <div className="mb-2 flex items-center gap-2">
            <Info className="h-4 w-4 text-primary" />
            <h3 className="font-medium">Submission Status</h3>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex items-center">
              <CheckCheck className="mr-2 h-4 w-4 text-green-500" />
              <span className="text-sm">Accepted: All test cases passed</span>
            </div>
            <div className="flex items-center">
              <XCircle className="mr-2 h-4 w-4 text-red-500" />
              <span className="text-sm">Failed: No test cases passed</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
