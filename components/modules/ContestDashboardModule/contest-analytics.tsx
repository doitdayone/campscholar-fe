"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/core/common/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/core/common/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/core/common/table"
import { Input } from "@/components/core/common/input"
import { Button } from "@/components/core/common/button"
import { Badge } from "@/components/core/common/badge"
import { Avatar, AvatarFallback } from "@/components/core/common/avatar"
import { Skeleton } from "@/components/core/common/skeleton"
import {
  Search,
  Filter,
  ChevronDown,
  FileCode,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Users,
  Award,
  FileText,
  Calendar,
  Code2,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/core/common/dropdown-menu"
import { useGetContestAnalysisQuery } from "@/store/queries/contest"
import React from "react"

export default function ContestAnalytics({ contestId }: { contestId: string }) {
  const {
    data: contestAnalysis,
    isLoading,
    error,
  } = useGetContestAnalysisQuery(contestId, {
    skip: !contestId,
  })
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedProblem, setSelectedProblem] = useState<string | null>(null)
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null)
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null)
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("teams")

  if (isLoading) {
    return <AnalyticsSkeleton />
  }

  if (error || !contestAnalysis) {
    return (
      <div className="text-center p-8 border rounded-md">
        <AlertCircle className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
        <h3 className="text-lg font-medium mb-1">No Data Available</h3>
        <p className="text-muted-foreground">Contest data could not be loaded.</p>
      </div>
    )
  }

  const { contest, problems, submissions, teams, statistics } = contestAnalysis

  // Determine if it's a team contest based on teamSize
  const isTeamContest = contest?.teamSize > 1

  // Filter submissions based on search and filters
  const filteredSubmissions =
    submissions?.filter((submission) => {
      const matchesSearch = searchQuery
        ? teams?.find(
            (team) =>
              team.members.some((member) => member.id === submission.submittedBy.id) &&
              team.name.toLowerCase().includes(searchQuery.toLowerCase()),
          ) !== undefined ||
          (problems?.find((p) => p.id === submission.problemId)?.name || "")
            .toLowerCase()
            .includes(searchQuery.toLowerCase())
        : true

      const matchesProblem = selectedProblem ? submission.problemId === selectedProblem : true
      const matchesTeam = selectedTeam
        ? teams?.find((team) => team.members.some((member) => member.id === submission.submittedBy.id))?.id ===
          selectedTeam
        : true
      const matchesStatus = selectedStatus ? submission.status === selectedStatus : true
      const matchesLanguage = selectedLanguage ? submission.language === selectedLanguage : true

      return matchesSearch && matchesProblem && matchesTeam && matchesStatus && matchesLanguage
    }) || []

  // Get unique languages from submissions
  const languages = Array.from(new Set(submissions?.map((s) => s.language) || []))

  // Get problem name by ID
  const getProblemName = (problemId: string) => {
    return problems?.find((p) => p.id === problemId)?.name || "Unknown Problem"
  }

  // Get team by member ID
  const getTeamByMemberId = (memberId: string) => {
    return teams?.find((team) => team.members.some((member) => member.id === memberId)) || null
  }

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  // Get status color
  const getStatusColor = (status: string) => {
    if (status === "accepted") return "text-green-500"
    return "text-red-500"
  }

  // Get status badge
  const getStatusBadge = (status: string) => {
    if (status === "accepted") return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
    return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
  }

  // Get status icon
  const getStatusIcon = (status: string) => {
    if (status === "accepted") return <CheckCircle2 className="h-4 w-4 text-green-500" />
    return <XCircle className="h-4 w-4 text-red-500" />
  }

  // Get difficulty badge
  const getDifficultyBadge = (difficulty: number) => {
    if (difficulty === 1) return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
    if (difficulty === 2) return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
    return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
  }

  // Get difficulty text
  const getDifficultyText = (difficulty: number) => {
    if (difficulty === 1) return "Easy"
    if (difficulty === 2) return "Medium"
    return "Hard"
  }

  // Get avatar fallback
  const getAvatarFallback = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
  }

  return (
    <div className="space-y-6">
      {/* Overview Section */}
      <Card>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            <div className="space-y-4">

              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-1">Contest Period</h4>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>
                    {formatDate(contest?.startTime)} - {formatDate(contest?.endTime)}
                  </span>
                </div>
              </div>
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-1">Team Size</h4>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>
                    {contest?.teamSize} {contest?.teamSize === 1 ? "person" : "people"} per team
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-1">Created By</h4>
                <div className="flex items-center gap-2">
                  <Avatar className="h-6 w-6">
                    <AvatarFallback name={contest?.createdBy?.name}>
                      {getAvatarFallback(contest?.createdBy?.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span>{contest?.createdBy.name}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-1">Number of Problems</h4>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-medium">{statistics.totalProblems}</span>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-1">Languages Used</h4>
                <div className="flex flex-wrap gap-2 mt-2">
                  {Object.entries(statistics.languagesUsed).map(([language, count]) => (
                    <Badge key={language} variant="outline" className="flex items-center gap-1">
                      <Code2 className="h-3 w-3" />
                      {language}
                      <span className="ml-1 text-xs bg-muted rounded-full px-1.5">{count}</span>
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs for Teams and Submissions */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-2">
          <TabsTrigger value="teams">Teams</TabsTrigger>
          <TabsTrigger value="submissions">Submissions</TabsTrigger>
        </TabsList>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="w-full" // Add this to ensure consistent width
          >
            <TabsContent value="teams" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Teams Leaderboard</CardTitle>
                  <CardDescription>{teams?.length || 0} teams participating in this contest</CardDescription>
                </CardHeader>
                <CardContent>
                  {teams && teams.length > 0 ? (
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-12">Rank</TableHead>
                            <TableHead>Team</TableHead>
                            <TableHead>Members</TableHead>
                            <TableHead className="text-right">Problems Solved</TableHead>
                            <TableHead className="text-right">Submissions</TableHead>
                            <TableHead className="text-right">Score</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {teams ? (
                            [...teams]
                              .sort((a, b) => b.score - a.score)
                              .map((team, index) => (
                                <TableRow key={team.id}>
                                  <TableCell className="font-medium">{index + 1}</TableCell>
                                  <TableCell>
                                    <div className="font-medium">{team.name}</div>
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex -space-x-2">
                                      {team.members?.map((member) => (
                                        <Avatar key={member.id} className="h-8 w-8 border-2 border-background">
                                          <AvatarFallback name={member.name}>
                                            {getAvatarFallback(member.name)}
                                          </AvatarFallback>
                                        </Avatar>
                                      ))}
                                      {team.members.length === 0 && (
                                        <span className="text-muted-foreground">No members</span>
                                      )}
                                    </div>
                                  </TableCell>
                                  <TableCell className="text-right">{team.problemsSolved}</TableCell>
                                  <TableCell className="text-right">{team.submissionsCount}</TableCell>
                                  <TableCell className="text-right font-bold">{team.score.toFixed(2)}</TableCell>
                                </TableRow>
                              ))
                          ) : (
                            <></>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  ) : (
                    <div className="text-center py-12 border rounded-md">
                      <Users className="h-12 w-12 mx-auto text-muted-foreground mb-3 opacity-50" />
                      <h3 className="text-lg font-medium mb-1">No Teams Available</h3>
                      <p className="text-muted-foreground">There are no teams participating in this contest yet.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="submissions" className="mt-6">
              <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by team or problem..."
                    className="pl-8"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Filter className="h-4 w-4 mr-1" />
                        {selectedProblem ? "Problem" : "All Problems"}
                        <ChevronDown className="h-3 w-3 ml-1 opacity-70" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setSelectedProblem(null)}>All Problems</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      {problems?.map((problem) => (
                        <DropdownMenuItem key={problem.id} onClick={() => setSelectedProblem(problem.id)}>
                          {problem.name}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Filter className="h-4 w-4 mr-1" />
                        {selectedStatus ? `Status: ${selectedStatus}` : "All Statuses"}
                        <ChevronDown className="h-3 w-3 ml-1 opacity-70" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setSelectedStatus(null)}>All Statuses</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => setSelectedStatus("accepted")}>Accepted</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setSelectedStatus("failed")}>Failed</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {languages.length > 0 && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm">
                          <Filter className="h-4 w-4 mr-1" />
                          {selectedLanguage ? `Language: ${selectedLanguage}` : "All Languages"}
                          <ChevronDown className="h-3 w-3 ml-1 opacity-70" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setSelectedLanguage(null)}>All Languages</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {languages?.map((language) => (
                          <DropdownMenuItem key={language} onClick={() => setSelectedLanguage(language)}>
                            {language}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </div>

              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle>Submissions</CardTitle>
                  <CardDescription>{filteredSubmissions.length} submissions found</CardDescription>
                </CardHeader>
                <CardContent>
                  {filteredSubmissions.length > 0 ? (
                    <SubmissionsList
                      filteredSubmissions={filteredSubmissions}
                      problems={problems || []}
                      getTeamByMemberId={getTeamByMemberId}
                      getProblemName={getProblemName}
                      getStatusIcon={getStatusIcon}
                      getStatusBadge={getStatusBadge}
                      getStatusColor={getStatusColor}
                      getAvatarFallback={getAvatarFallback}
                      formatDate={formatDate}
                    />
                  ) : (
                    <div className="text-center py-12 border rounded-md">
                      <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-3 opacity-50" />
                      <h3 className="text-lg font-medium mb-1">No Submissions Found</h3>
                      <p className="text-muted-foreground">No submissions match your search criteria.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </motion.div>
        </AnimatePresence>
      </Tabs>
    </div>
  )
}

function AnalyticsSkeleton() {
  return (
    <div className="w-full space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-[200px] w-full" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-10 w-[400px]" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    </div>
  )
}

interface Problem {
  id: string
  name: string
  difficulty: number
  maxScore: number
  type: string
  lastUpdated: string
}

interface Submission {
  id: string
  problemId: string
  submittedBy: {
    id: string
    name: string
  }
  status: string
  score: number
  passedTestCases: number
  totalTestCases: number
  language: string
  submittedAt: string
}

interface TeamSubmissions {
  team: Team | null
  problemSubmissions: Record<
    string,
    {
      problemName: string
      submissions: Submission[]
    }
  >
}

interface SubmissionsListProps {
  filteredSubmissions: Submission[]
  problems: Problem[]
  getTeamByMemberId: (id: string) => Team | null
  getProblemName: (id: string) => string
  getStatusIcon: (status: string) => React.ReactNode
  getStatusBadge: (status: string) => string
  getStatusColor: (status: string) => string
  getAvatarFallback: (name: string) => string
  formatDate: (date: string) => string
}

interface Member {
  id: string
  name: string
}

interface Team {
  id: string
  name: string
  rank: number
  score: number
  problemsSolved: number
  submissionsCount: number
  members: Member[]
}

function SubmissionsList({
  filteredSubmissions,
  problems,
  getTeamByMemberId,
  getProblemName,
  getStatusIcon,
  getStatusBadge,
  getStatusColor,
  getAvatarFallback,
  formatDate,
}: SubmissionsListProps) {
  // State to track which teams are expanded
  const [expandedTeams, setExpandedTeams] = useState<Record<string, boolean>>({})

  // Group submissions by team
  const submissionsByTeam = filteredSubmissions.reduce(
    (acc, submission) => {
      const team = getTeamByMemberId(submission.submittedBy.id)
      const teamId = team?.id || "individual"

      if (!acc[teamId]) {
        acc[teamId] = {
          team,
          problemSubmissions: {},
        }
      }

      // Group by problem within each team
      const problemId = submission.problemId
      if (!acc[teamId].problemSubmissions[problemId]) {
        acc[teamId].problemSubmissions[problemId] = {
          problemName: getProblemName(problemId),
          submissions: [],
        }
      }

      acc[teamId].problemSubmissions[problemId].submissions.push(submission)
      return acc
    },
    {} as Record<string, TeamSubmissions>,
  )

  // Toggle team expansion
  const toggleTeam = (teamId: string) => {
    setExpandedTeams((prev) => ({
      ...prev,
      [teamId]: !prev[teamId],
    }))
  }

  return (
    <div className="space-y-3">
      {Object.entries(submissionsByTeam).map(([teamId, { team, problemSubmissions }]) => {
        const isExpanded = expandedTeams[teamId] || false
        const totalSubmissions = Object.values(problemSubmissions).reduce(
          (count, { submissions }) => count + submissions.length,
          0,
        )

        return (
          <div key={teamId} className="border rounded-md overflow-hidden">
            {/* Team header - clickable to expand/collapse */}
            <div
              className={`flex items-center justify-between p-3 cursor-pointer ${
                isExpanded ? "bg-primary/10" : "bg-muted/30"
              }`}
              onClick={() => toggleTeam(teamId)}
            >
              <div className="flex items-center gap-2">
                <Users className={`h-5 w-5 ${isExpanded ? "text-primary" : "text-muted-foreground"}`} />
                <span className="font-medium">{team ? team.name : "Individual Submissions"}</span>
                <Badge variant="outline" className="ml-2">
                  {totalSubmissions} {totalSubmissions === 1 ? "submission" : "submissions"}
                </Badge>
              </div>
              <ChevronDown className={`h-5 w-5 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
            </div>

            {/* Expanded content - problems and submissions */}
            {isExpanded && (
              <div className="border-t">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Problem</TableHead>
                      <TableHead>Submitted By</TableHead>
                      <TableHead>Score</TableHead>
                      <TableHead>Language</TableHead>
                      <TableHead className="text-right">Submitted At</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Object.entries(problemSubmissions).map(([problemId, { problemName, submissions }]) => (
                      <React.Fragment key={problemId}>
                        {/* Problem header */}
                        <TableRow className="bg-muted/20">
                          <TableCell colSpan={6} className="py-2">
                            <div className="font-medium flex items-center gap-2">
                              <FileText className="h-4 w-4 text-muted-foreground" />
                              {problemName} ({submissions.length}{" "}
                              {submissions.length === 1 ? "submission" : "submissions"})
                            </div>
                          </TableCell>
                        </TableRow>

                        {/* Submissions for this problem */}
                        {submissions
                          .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
                          .map((submission) => {
                            const problem = problems?.find((p) => p.id === submission.problemId)

                            return (
                              <TableRow key={submission.id} className="hover:bg-muted/10">
                                <TableCell className="pl-6 font-medium">{problemName}</TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-2">
                                    <Avatar className="h-6 w-6">
                                      <AvatarFallback name={submission.submittedBy.name}>
                                        {getAvatarFallback(submission.submittedBy.name)}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div className="font-medium">{submission.submittedBy.name}</div>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-1">
                                    <span className={getStatusColor(submission.status)}>
                                      {submission.score.toFixed(2)}
                                    </span>
                                    <span className="text-muted-foreground">/ {problem?.maxScore || 0}</span>
                                  </div>
                                  <div className="text-xs text-muted-foreground">
                                    {submission.passedTestCases} / {submission.totalTestCases} tests
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-1">
                                    <FileCode className="h-4 w-4 text-muted-foreground" />
                                    <span>{submission.language}</span>
                                  </div>
                                </TableCell>
                                <TableCell className="text-right">{formatDate(submission.submittedAt)}</TableCell>
                              </TableRow>
                            )
                          })}
                      </React.Fragment>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

