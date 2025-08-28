"use client"

import { useState, useMemo, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/core/common/card"
import { Badge } from "@/components/core/common/badge"
import { Button } from "@/components/core/common/button"
import { Avatar, AvatarFallback } from "@/components/core/common/avatar"
import { Progress } from "@/components/core/common/progress"
import { ScrollArea } from "@/components/core/common/scroll-area"
import { AlertTriangle, Search, Filter, ChevronLeft, Loader2 } from "lucide-react"
import { Input } from "@/components/core/common/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/core/common/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/core/common/tabs"
import { formatDistanceToNow, format } from "date-fns"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/core/common/dialog"
import { useGetCheatLogsQuery } from "@/store/queries/cheat"

// Violation types from the provided code
type ViolationType =
  | "tab_switch"
  | "fullscreen_exit"
  | "window_blur"
  | "clipboard_usage"
  | "window_resize"
  | "developer_tools"
  | "browser_extension"
  | "multiple_displays"
  | "context_menu"
  | "drag_drop"
  | "visibility_change"
  | "security_alert"

// Violation color mapping for visual indicators
const violationColors: Record<string, { bg: string; text: string; border: string }> = {
  tab_switch: {
    bg: "bg-amber-100",
    text: "text-amber-800",
    border: "border-amber-200",
  },
  fullscreen_exit: {
    bg: "bg-amber-100",
    text: "text-amber-800",
    border: "border-amber-200",
  },
  window_blur: {
    bg: "bg-amber-100",
    text: "text-amber-800",
    border: "border-amber-200",
  },
  clipboard_usage: {
    bg: "bg-red-100",
    text: "text-red-800",
    border: "border-red-200",
  },
  window_resize: {
    bg: "bg-blue-100",
    text: "text-blue-800",
    border: "border-blue-200",
  },
  developer_tools: {
    bg: "bg-red-100",
    text: "text-red-800",
    border: "border-red-200",
  },
  browser_extension: {
    bg: "bg-purple-100",
    text: "text-purple-800",
    border: "border-purple-200",
  },
  multiple_displays: {
    bg: "bg-red-100",
    text: "text-red-800",
    border: "border-red-200",
  },
  context_menu: {
    bg: "bg-amber-100",
    text: "text-amber-800",
    border: "border-amber-200",
  },
  drag_drop: {
    bg: "bg-amber-100",
    text: "text-amber-800",
    border: "border-amber-200",
  },
  inactivity: {
    bg: "bg-blue-100",
    text: "text-blue-800",
    border: "border-blue-200",
  },
  visibility_change: {
    bg: "bg-amber-100",
    text: "text-amber-800",
    border: "border-amber-200",
  },
  security_alert: {
    bg: "bg-red-100",
    text: "text-red-800",
    border: "border-red-200",
  },
  default: {
    bg: "bg-gray-100",
    text: "text-gray-800",
    border: "border-gray-200",
  },
}

// Helper functions
const getViolationColor = (violation: string) => {
  return violationColors[violation] || violationColors.default
}

const formatViolationType = (type: string) => {
  return type
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

function getViolationMessage(type: ViolationType): string {
  switch (type) {
    case "tab_switch":
      return "Tab switching detected. Please stay in the exam window."
    case "fullscreen_exit":
      return "Fullscreen mode exited. Please return to fullscreen mode."
    case "clipboard_usage":
      return "Clipboard usage detected. Copy/paste is not allowed."
    case "window_resize":
      return "Window resizing detected. Please maintain fullscreen mode."
    case "developer_tools":
      return "Developer tools detected. Please close them immediately."
    case "browser_extension":
      return "Unauthorized browser extensions detected."
    case "multiple_displays":
      return "Only one display is allowed."
    case "context_menu":
      return "Right-click is disabled during the exam."
    case "drag_drop":
      return "Drag and drop is disabled during the exam."
    case "visibility_change":
      return "Window visibility changed. Please keep the exam window visible."
    case "security_alert":
      return "Security alert triggered."
    default:
      return "Security violation detected."
  }
}

interface Student {
  studentId: string
  studentName?: string
  cheatLogs?: any[]
}

export default function CheatMonitor({ contestId }: { contestId: string }) {
  // State for filtering and search
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState<string>("all")
  const [activeTab, setActiveTab] = useState("overview")

  // State for student detail dialog
  const [selectedStudent, setSelectedStudent] = useState<
    | (Student & {
        violationCount: number
        latestViolation: Date | null
        violationsByType: Record<string, number>
      })
    | null
  >(null)
  const [detailOpen, setDetailOpen] = useState(false)

  // Use RTK Query to fetch data
  const { data, isLoading, isError, refetch } = useGetCheatLogsQuery(contestId)

  // Add auto-refresh every 5 seconds
  useEffect(() => {
    const intervalId = setInterval(() => {
      refetch()
    }, 5000)

    // Clean up interval on component unmount
    return () => clearInterval(intervalId)
  }, [refetch])

  // Process and sort students by violation count
  const processedStudents = useMemo(() => {
    if (!data?.result?.students) return []

    return [...(data.result.students || [])]
      .map((student) => {
        // Create a safe copy of the student to avoid modifying the original
        const studentCopy = { ...student }
        const cheatLogs = studentCopy.cheatLogs ? [...studentCopy.cheatLogs] : []

        // Calculate violation count and latest violation
        const violationCount = cheatLogs?.length || 0
        const latestViolation =
          violationCount > 0 && cheatLogs[violationCount - 1]?.createdDate
            ? new Date(cheatLogs[violationCount - 1].createdDate)
            : null

        // Group violations by type
        const violationsByType =
          cheatLogs?.reduce(
            (acc, log) => {
              if (log?.violation) {
                acc[log.violation] = (acc[log.violation] || 0) + 1
              }
              return acc
            },
            {} as Record<string, number>,
          ) || {}

        return {
          ...studentCopy,
          cheatLogs,
          violationCount,
          latestViolation,
          violationsByType,
        }
      })
      .sort((a, b) => b.violationCount - a.violationCount)
  }, [data])

  // Filter students based on search and filter type
  const filteredStudents = useMemo(() => {
    if (!processedStudents?.length) return []

    return processedStudents.filter((student) => {
      // Filter by search term
      const matchesSearch = student.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) || false

      // Filter by violation type
      const matchesFilter =
        filterType === "all" ||
        (filterType === "high" && student.violationCount >= 3) ||
        (filterType === "medium" && student.violationCount >= 1 && student.violationCount < 3) ||
        (filterType === "none" && student.violationCount === 0)

      return matchesSearch && matchesFilter
    })
  }, [processedStudents, searchTerm, filterType])

  // Calculate statistics
  const stats = useMemo(() => {
    if (!processedStudents?.length) return { total: 0, withViolations: 0, highRisk: 0 }

    const total = processedStudents.length
    const withViolations = processedStudents.filter((s) => s.violationCount > 0).length
    const highRisk = processedStudents.filter((s) => s.violationCount >= 3).length

    return { total, withViolations, highRisk }
  }, [processedStudents])

  // Handle student selection for detail view
  const handleStudentClick = (student: (typeof processedStudents)[0]) => {
    setSelectedStudent(student)
    setDetailOpen(true)
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading cheat monitoring data...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (isError) {
    return (
      <div className="flex h-[400px] flex-col items-center justify-center gap-4">
        <AlertTriangle className="h-12 w-12 text-red-500" />
        <h3 className="text-xl font-bold">Failed to load cheat monitoring data</h3>
        <p className="text-muted-foreground">There was an error loading the data. Please try again.</p>
        <Button onClick={() => refetch()}>Retry</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search students..."
              className="w-full pl-9 sm:w-[200px]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="flex w-full items-center gap-2 sm:w-[220px]">
              <Filter className="h-4 w-4 shrink-0" />
              <SelectValue className="whitespace-normal break-words text-left" placeholder="Filter by risk" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">All Students</SelectItem>
              <SelectItem value="high">High Risk (3+ violations)</SelectItem>
              <SelectItem value="medium">Medium Risk (1-2 violations)</SelectItem>
              <SelectItem value="none">No Violations</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Students</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.total}</div>
            <p className="mt-1 text-xs text-muted-foreground">Monitoring all students in this contest</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Students with Violations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.withViolations}</div>
            <Progress value={(stats.withViolations / Math.max(stats.total, 1)) * 100} className="mt-2 h-2" />
            <p className="mt-1 text-xs text-muted-foreground">
              {((stats.withViolations / Math.max(stats.total, 1)) * 100).toFixed(1)}% of students have violations
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">High Risk Students</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">{stats.highRisk}</div>
            <Progress
              value={(stats.highRisk / Math.max(stats.total, 1)) * 100}
              className="mt-2 h-2 bg-red-100"
              indicatorClassName="bg-red-600"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              {((stats.highRisk / Math.max(stats.total, 1)) * 100).toFixed(1)}% of students are high risk (3+
              violations)
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content with Tabs */}
      <Card className="overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <CardHeader className="pb-0">
            <div className="flex items-center justify-between">
              <CardTitle>
                Student Monitoring
                {filteredStudents?.length > 0 && (
                  <Badge variant="outline" className="ml-2">
                    {filteredStudents.length} {filteredStudents.length === 1 ? "student" : "students"}
                  </Badge>
                )}
              </CardTitle>
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="timeline">Timeline</TabsTrigger>
              </TabsList>
            </div>
            <CardDescription>
              {activeTab === "overview"
                ? "Visual overview of all students and their violation status"
                : activeTab === "details"
                  ? "Detailed list of students sorted by violation count"
                  : "Timeline of all violations across students"}
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-6">
            <TabsContent value="overview" className="m-0">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {filteredStudents?.map((student) => (
                  <div
                    key={student.studentId}
                    className={`relative flex flex-col items-center rounded-lg border p-3 text-center ${
                      student.violationCount >= 3
                        ? "border-red-300 bg-red-50"
                        : student.violationCount > 0
                          ? "border-amber-300 bg-amber-50"
                          : "border-green-300 bg-green-50"
                    } cursor-pointer transition-all duration-200 hover:scale-105 hover:border-primary hover:shadow-md`}
                    onClick={() => handleStudentClick(student)}
                  >
                    {student.violationCount > 0 && (
                      <Badge
                        className={`absolute -right-2 -top-2 ${
                          student.violationCount >= 3 ? "bg-red-600" : "bg-amber-500"
                        }`}
                      >
                        {student.violationCount}
                      </Badge>
                    )}
                    <Avatar className="mb-2 h-12 w-12">
                      <AvatarFallback>
                        {student.studentName
                          ?.split(" ")
                          .map((n) => n?.[0])
                          .join("")
                          .substring(0, 2)
                          .toUpperCase() || "ST"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="max-w-full truncate text-sm font-medium">{student.studentName}</div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {student.violationCount === 0
                        ? "No violations"
                        : `Last: ${student.latestViolation ? formatDistanceToNow(student.latestViolation, { addSuffix: true }) : "N/A"}`}
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="details" className="m-0">
              <ScrollArea className="h-[500px] pr-4">
                <div className="space-y-3">
                  {filteredStudents?.map((student) => (
                    <div
                      key={student.studentId}
                      className={`mb-3 rounded-lg border p-4 ${
                        student.violationCount >= 3
                          ? "border-red-300 bg-red-50"
                          : student.violationCount > 0
                            ? "border-amber-300 bg-amber-50"
                            : "border-green-300 bg-green-50"
                      } cursor-pointer transition-all duration-200 hover:border-primary hover:shadow-md`}
                      onClick={() => handleStudentClick(student)}
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback>
                              {student.studentName
                                ?.split(" ")
                                .map((n) => n?.[0])
                                .join("")
                                .substring(0, 2)
                                .toUpperCase() || "ST"}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{student.studentName}</div>
                            <div className="text-xs text-muted-foreground">
                              {student.violationCount === 0
                                ? "No violations detected"
                                : `${student.violationCount} violation${student.violationCount !== 1 ? "s" : ""}`}
                            </div>
                          </div>
                        </div>
                        {student.violationCount > 0 && (
                          <Badge className={student.violationCount >= 3 ? "bg-red-600" : "bg-amber-500"}>
                            {student.violationCount >= 3 ? "High Risk" : "Medium Risk"}
                          </Badge>
                        )}
                      </div>

                      {student.violationCount > 0 && (
                        <div className="mt-3">
                          <div className="mb-1.5 text-xs font-medium">Violation Types:</div>
                          <div className="flex flex-wrap gap-2">
                            {Object.entries(student.violationsByType || {}).map(([type, count]) => {
                              const colors = getViolationColor(type)
                              return (
                                <Badge
                                  key={type}
                                  variant="outline"
                                  className={`${colors.bg} ${colors.text} ${colors.border}`}
                                >
                                  {formatViolationType(type)}: {count}
                                </Badge>
                              )
                            })}
                          </div>
                        </div>
                      )}

                      {student.latestViolation && (
                        <div className="mt-2 text-xs text-muted-foreground">
                          Last violation:{" "}
                          {formatDistanceToNow(student.latestViolation, {
                            addSuffix: true,
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="timeline" className="m-0">
              <ScrollArea className="h-[500px] pr-4">
                {(() => {
                  // Create a flattened array of all violations with student info
                  const allViolations =
                    filteredStudents?.flatMap((student) =>
                      (student.cheatLogs || [])
                        .filter((log) => log?.id && log?.violation)
                        .map((log) => ({
                          ...log,
                          studentName: student.studentName,
                          studentId: student.studentId,
                        })),
                    ) || []

                  // Sort violations by date
                  const sortedViolations = [...allViolations].sort(
                    (a, b) => new Date(b?.createdDate || 0).getTime() - new Date(a?.createdDate || 0).getTime(),
                  )

                  if (sortedViolations.length === 0) {
                    return <div className="py-8 text-center text-muted-foreground">No violations recorded yet</div>
                  }

                  return (
                    <div className="relative ml-4 space-y-6 border-l border-gray-200 pl-6">
                      {sortedViolations.map((violation) => {
                        const colors = getViolationColor(violation.violation)
                        const student = processedStudents.find((s) => s.studentId === violation.studentId)

                        return (
                          <div
                            key={violation.id}
                            className="relative"
                            onClick={() => student && handleStudentClick(student)}
                          >
                            <div
                              className={`absolute -left-10 h-4 w-4 rounded-full ${colors.bg} ${colors.border} mt-1 border-2`}
                            ></div>
                            <div className="mb-1 text-xs text-muted-foreground">
                              {format(new Date(violation.createdDate), "MMM d, yyyy h:mm a")}
                            </div>
                            <div
                              className={`rounded-lg p-3 ${colors.bg} ${colors.border} cursor-pointer border transition-shadow hover:shadow-md`}
                            >
                              <div className="mb-1 flex items-center gap-2">
                                <Avatar className="h-6 w-6">
                                  <AvatarFallback>
                                    {violation.studentName
                                      ?.split(" ")
                                      .map((n) => n?.[0])
                                      .join("")
                                      .substring(0, 2)
                                      .toUpperCase() || "ST"}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="font-medium">{violation.studentName}</span>
                              </div>
                              <div className={`${colors.text} font-medium`}>
                                {formatViolationType(violation.violation)}
                              </div>
                              <div className="mt-1 text-sm">{violation.detail}</div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )
                })()}
              </ScrollArea>
            </TabsContent>
          </CardContent>
        </Tabs>
      </Card>

      {/* Student Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="flex max-h-[90vh] max-w-3xl flex-col overflow-hidden">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="mr-1 h-8 w-8" onClick={() => setDetailOpen(false)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                Student Details
              </DialogTitle>
            </div>
            <DialogDescription>Detailed violation history for this student</DialogDescription>
          </DialogHeader>

          {selectedStudent && (
            <div className="flex flex-col overflow-hidden">
              {/* Student Header */}
              <div
                className={`mb-4 flex items-center gap-4 rounded-lg p-4 ${
                  selectedStudent.violationCount >= 3
                    ? "border border-red-200 bg-red-50"
                    : selectedStudent.violationCount > 0
                      ? "border border-amber-200 bg-amber-50"
                      : "border border-green-200 bg-green-50"
                } `}
              >
                <Avatar className="h-12 w-12">
                  <AvatarFallback>
                    {selectedStudent.studentName
                      ?.split(" ")
                      .map((n) => n?.[0])
                      .join("")
                      .substring(0, 2)
                      .toUpperCase() || "ST"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="text-lg font-bold">{selectedStudent.studentName}</h3>
                  <div className="text-sm text-muted-foreground">
                    {selectedStudent.violationCount === 0
                      ? "No violations detected"
                      : `${selectedStudent.violationCount} violation${selectedStudent.violationCount !== 1 ? "s" : ""}`}
                  </div>
                </div>
                {selectedStudent.violationCount > 0 && (
                  <Badge className={selectedStudent.violationCount >= 3 ? "bg-red-600" : "bg-amber-500"}>
                    {selectedStudent.violationCount >= 3 ? "High Risk" : "Medium Risk"}
                  </Badge>
                )}
              </div>

              {/* Violation List */}
              <div className="flex-1 overflow-hidden">
                <h4 className="mb-3 font-medium">Violation History</h4>
                <ScrollArea className="h-[calc(70vh-180px)]">
                  {selectedStudent.cheatLogs?.length ? (
                    <div className="space-y-3 pr-4">
                      {[...(selectedStudent.cheatLogs || [])]
                        .sort(
                          (a, b) => new Date(b?.createdDate || 0).getTime() - new Date(a?.createdDate || 0).getTime(),
                        )
                        .map((log) => {
                          if (!log?.id || !log?.violation) return null
                          const colors = getViolationColor(log.violation)
                          return (
                            <div key={log.id} className={`rounded-lg p-4 ${colors.bg} ${colors.border} border`}>
                              <div className="mb-2 flex items-start justify-between">
                                <div className={`${colors.text} font-medium`}>{formatViolationType(log.violation)}</div>
                                <div className="text-xs text-muted-foreground">
                                  {format(new Date(log.createdDate), "MMM d, yyyy h:mm:ss a")}
                                </div>
                              </div>
                              <p className="text-sm">{log.detail}</p>
                              <div className="mt-2 text-xs text-muted-foreground">
                                {formatDistanceToNow(new Date(log.createdDate), { addSuffix: true })}
                              </div>
                            </div>
                          )
                        })}
                    </div>
                  ) : (
                    <div className="py-8 text-center text-muted-foreground">
                      No violations recorded for this student
                    </div>
                  )}
                </ScrollArea>
              </div>

              {/* Summary */}
              {selectedStudent.violationCount > 0 && (
                <div className="mt-4 border-t pt-4">
                  <h4 className="mb-2 font-medium">Violation Summary</h4>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(selectedStudent.violationsByType || {}).map(([type, count]) => {
                      const colors = getViolationColor(type)
                      return (
                        <Badge key={type} variant="outline" className={`${colors.bg} ${colors.text} ${colors.border}`}>
                          {formatViolationType(type)}: {count}
                        </Badge>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

