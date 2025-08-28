"use client";
import Back from "@/components/core/common/back";
import { Badge } from "@/components/core/common/badge";
import { Button } from "@/components/core/common/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/core/common/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/core/common/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/core/common/table";
import {
  ProblemOfTopic,
  TopicOfStudentSubmission,
  useGetStudentSubmissionsQuery,
} from "@/store/queries/instructor-classroom";
import { Label } from "@radix-ui/react-label";
import { CheckCircle } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";

export default function StudentProgressPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedTopic = searchParams.get("topic") || "all";

  const params = useParams();
  const classroomId = Array.isArray(params.classroomId)
    ? params.classroomId[0]
    : params.classroomId;
  const studentId = Array.isArray(params.studentId)
    ? params.studentId[0]
    : params.studentId;
  const {
    data: studentData,
    isLoading,
    error,
  } = useGetStudentSubmissionsQuery({
    classroomId,
    studentId,
  });

  const allProblems = useMemo(() => {
    if (!studentData) return []; // Prevent running with undefined data
    if (!studentData.topics || !Array.isArray(studentData.topics)) return [];
    return studentData.topics.flatMap((topic: TopicOfStudentSubmission) =>
      topic.problems.map((problem: ProblemOfTopic) => ({
        ...problem,
        topicId: topic.topicId,
      })),
    );
  }, [studentData]);

  const filteredProblems =
    selectedTopic === "all"
      ? allProblems
      : allProblems.filter(
          (problem: ProblemOfTopic) => problem.topicId === selectedTopic,
        );

  const problemsByTopic = useMemo(() => {
    return filteredProblems.reduce(
      (acc: Record<string, ProblemOfTopic[]>, problem: ProblemOfTopic) => {
        if (!acc[problem.topicId]) acc[problem.topicId] = [];
        acc[problem.topicId].push(problem);
        return acc;
      },
      {} as Record<string, ProblemOfTopic[]>,
    );
  }, [filteredProblems]);

  const handleTopicChange = (newTopic: string) => {
    const newParams = new URLSearchParams(searchParams.toString());
    newParams.set("topic", newTopic); // Update topic query param
    router.push(
      `/administration/classrooms/manage/${classroomId}/student/${studentId}?${newParams.toString()}`,
    );
  };

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p>Error loading student data</p>;
  if (!studentData) return <p>No data available for this student.</p>;

  return (
    <div className="min-h-screen w-full space-y-2 p-6 pb-4">
      <div>
        <Back text="Back to Student Progress" />
        <h1 className="text-3xl font-bold tracking-tight">
          {studentData.studentName}
        </h1>
        <p className="mt-1 text-muted-foreground">
          Student Code: {studentData.studentCode} | Overall Progress:{" "}
          {studentData.overallProgress.toFixed(1)}%
        </p>
      </div>

      <div className="flex items-center justify-between">
        <div className="w-64">
          <Select value={selectedTopic} onValueChange={handleTopicChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select a topic" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Topics</SelectItem>
              {studentData.topics.map((topic: TopicOfStudentSubmission) => (
                <SelectItem key={topic.topicId} value={topic.topicId}>
                  {topic.topicName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <p className="text-sm text-muted-foreground">
          Showing {filteredProblems.length} problems
        </p>
      </div>

      {Object.entries(problemsByTopic).map(([topicId, topicProblems]) => {
        const topic = studentData.topics.find(
          (t: TopicOfStudentSubmission) => t.topicId === topicId,
        );
        return (
          <Card key={topicId}>
            <CardHeader>
              <div className="flex items-center justify-start gap-2">
                <CardTitle>
                  {topic ? topic.topicName : "Unknown Topic"}
                </CardTitle>
                {topic?.isExamMode && (
                  <CardTitle>
                    <div className="flex items-center gap-1 text-sm text-green-500">
                      <CheckCircle className="h-4 w-4" />
                      <Label htmlFor="exam-mode" className="text-sm">
                        Exam Mode
                      </Label>
                    </div>
                  </CardTitle>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Problem Name</TableHead>
                    <TableHead className="text-right">Max Score</TableHead>
                    <TableHead className="text-right">Score Earned</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Submissions</TableHead>
                    <TableHead>Last Submitted</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Array.isArray(topicProblems) &&
                    topicProblems.map((problem: ProblemOfTopic) => (
                      <TableRow key={problem.problemId}>
                        <TableCell className="font-medium">
                          {problem.problemName}
                        </TableCell>
                        <TableCell className="text-right">
                          {problem.maxScore.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right">
                          {problem.scoreEarned.toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              problem.status === "Accepted"
                                ? "success"
                                : problem.status === "Wrong Answer"
                                  ? "destructive"
                                  : "warning"
                            }
                          >
                            {problem.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {problem.submissions}
                        </TableCell>
                        <TableCell>
                          {problem.lastSubmitted
                            ? new Date(
                                problem.lastSubmitted,
                              ).toLocaleDateString()
                            : "N/A"}
                        </TableCell>
                        <TableCell className="text-right">
                          {problem.submissions > 0 && (
                            <Button asChild size="sm">
                              <Link
                                href={`/administration/classrooms/manage/${classroomId}/student/${studentId}/submission/${problem.problemId}`}
                              >
                                View Submission
                              </Link>
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
            <CardFooter className="flex items-center justify-between">
              <div className="text-sm font-medium text-muted-foreground">
                Summary:{" "}
                {Array.isArray(topicProblems) && topicProblems.length > 0
                  ? (
                      (topicProblems.reduce(
                        (acc, curr) => acc + curr.scoreEarned,
                        0,
                      ) /
                        topicProblems.reduce(
                          (acc, curr) => acc + curr.maxScore,
                          0,
                        )) *
                      10
                    ).toFixed(1)
                  : "0.0"}{" "}
                / 10
              </div>
            </CardFooter>
          </Card>
        );
      })}

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Total Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {filteredProblems
                .reduce(
                  (acc: number, curr: ProblemOfTopic) => acc + curr.scoreEarned,
                  0,
                )
                .toFixed(2)}{" "}
              /
              {filteredProblems
                .reduce(
                  (acc: number, curr: ProblemOfTopic) => acc + curr.maxScore,
                  0,
                )
                .toFixed(2)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Completion Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {(
                (filteredProblems.filter(
                  (p: ProblemOfTopic) => p.status === "Accepted",
                ).length /
                  filteredProblems.length) *
                100
              ).toFixed(2)}
              %
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Total Submissions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {filteredProblems.reduce(
                (acc: number, curr: ProblemOfTopic) => acc + curr.submissions,
                0,
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
