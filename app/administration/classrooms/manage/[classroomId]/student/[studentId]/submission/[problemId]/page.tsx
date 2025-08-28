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
import { Input } from "@/components/core/common/input";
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
import { Textarea } from "@/components/core/common/textarea";
import {
  useGetSubmissionDetailsQuery,
  useGetSubmissionScoreFeedbackQuery,
  useUpdateSubmissionFeedbackMutation,
  useUpdateSubmissionScoreMutation,
} from "@/store/queries/instructor-classroom";
import { Editor } from "@monaco-editor/react";
import { Check, X } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
interface TestCase {
  testCaseId: string;
  input: string;
  expectedOutput: string;
  userOutput: string;
  isPassed: boolean;
}

export default function SubmissionReviewPage() {
  const params = useParams();
  const studentId =
    typeof params.studentId === "string"
      ? params.studentId
      : params.studentId?.[0] || "";
  const problemId =
    typeof params.problemId === "string"
      ? params.problemId
      : params.problemId?.[0] || "";
  const router = useRouter();
  const [theme, setTheme] = useState("light");
  const {
    data: submissionData,
    isLoading,
    error,
  } = useGetSubmissionDetailsQuery({ studentId, problemId });

  const submission = submissionData?.result || {
    studentId: "",
    studentCode: "",
    studentName: "",
    problemName: "",
    problemScore: 0,
    submissionId: "",
    submissionCode: "",
    language: "javascript", // or any default from ProgrammingLanguage type
    submissionCount: 0,
    totalExecutionTime: 0,
    totalMemoryUsageInMB: 0,
    testCaseResults: [],
    isPassed: false,
  };

  const { data: fetchedScoreFeedback, refetch: refetchScoreFeedback } =
    useGetSubmissionScoreFeedbackQuery(
      submission ? submission.submissionId : "",
    );

  const [score, setScore] = useState(fetchedScoreFeedback?.result?.score || "");
  const [feedback, setFeedback] = useState(
    fetchedScoreFeedback?.result?.feedback || "",
  );

  useEffect(() => {
    if (fetchedScoreFeedback?.result) {
      setScore(fetchedScoreFeedback.result.score);
      setFeedback(fetchedScoreFeedback.result.feedback);
    }
  }, [fetchedScoreFeedback]);

  const [updateSubmissionScore] = useUpdateSubmissionScoreMutation();
  const [updateSubmissionFeedback] = useUpdateSubmissionFeedbackMutation();

  const handleUpdateScore = async () => {
    if (!submission?.submissionId) {
      toast.error("Submission ID is missing!");
      return;
    }

    try {
      await updateSubmissionScore({
        submissionId: submission.submissionId,
        score: Number(score),
      }).unwrap();

      toast.success("Score updated successfully!");
      refetchScoreFeedback();
    } catch (error) {
      console.error("Error updating score:", error);
      toast.error("Failed to update score");
    }
  };

  const handleUpdateFeedback = async () => {
    if (!submission?.submissionId) {
      toast.error("Submission ID is missing!");
      return;
    }

    try {
      await updateSubmissionFeedback({
        submissionId: submission.submissionId,
        feedback,
      }).unwrap();

      toast.success("Feedback submitted successfully!");
      refetchScoreFeedback();
    } catch (error) {
      console.error("Error updating feedback:", error);
      toast.error("Failed to submit feedback");
    }
  };

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p>Error loading submission details</p>;

  return (
    <div className="min-h-screen w-full space-y-2 p-6 pb-4">
      <div>
        <Back text="Back to Student Progress" />
        <h1 className="text-3xl font-bold tracking-tight">Submission Review</h1>
        <p className="mt-1 text-muted-foreground">
          Problem: {submission.problemName}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Student Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="grid grid-cols-3 gap-4">
                <div className="font-medium">Student Code:</div>
                <div className="col-span-2">{submission.studentCode}</div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="font-medium">Student Name:</div>
                <div className="col-span-2">{submission.studentName}</div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="font-medium">Total Execution Time:</div>
                <div className="col-span-2">
                  {submission.totalExecutionTime
                    ? submission.totalExecutionTime.toFixed(4) + " "
                    : "<0.01 "}
                  seconds
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="font-medium">Total Memory Usage:</div>
                <div className="col-span-2">
                  {submission.totalMemoryUsageInMB
                    ? submission.totalMemoryUsageInMB.toFixed(4) + " "
                    : "<0.01 "}
                  MB
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="font-medium">Is Passed:</div>
                <div className="col-span-2">
                  {submission.isPassed ? "Passed" : "Not Passed"}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Score and Feedback</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Score (Out of {submission.problemScore})
                </label>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min="0"
                    max={submission.problemScore}
                    step="0.1" // Allow decimal steps
                    value={score}
                    onChange={(e) => {
                      const newScore = parseFloat(e.target.value);
                      if (
                        !isNaN(newScore) &&
                        newScore >= 0 &&
                        newScore <= submission.problemScore
                      ) {
                        setScore(newScore); // Only update state if within valid range
                      }
                    }}
                    className="w-24"
                  />
                  <Button onClick={handleUpdateScore}>Update Score</Button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Instructor Feedback
                </label>
                <Textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  rows={4}
                  placeholder="Provide feedback to the student..."
                />
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={handleUpdateFeedback} className="w-full">
              Submit Feedback
            </Button>
          </CardFooter>
        </Card>
      </div>

      <Card>
        <CardContent>
          <div className="mb-4 mt-2 flex items-center gap-4 px-4">
            <h2 className="text-lg font-semibold">Code Submission</h2>
            <Select value={theme} onValueChange={setTheme}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Select Theme" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="vs-dark">Dark</SelectItem>
                <SelectItem value="light">Light</SelectItem>
                <SelectItem value="hc-black">High Contrast</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="max-h-96 overflow-auto rounded-md bg-muted p-4">
            <Editor
              height="300px"
              defaultLanguage={submission.language.toString() || "javascript"}
              value={submission.submissionCode}
              theme={theme}
              options={{
                readOnly: true,
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                wordWrap: "on",
                fontSize: 14,
              }}
            />
          </div>
        </CardContent>
      </Card>

      {submission.testCaseResults.length !== 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Test Cases Results</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Test Case</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Expected</TableHead>
                  <TableHead>Actual</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(submission?.testCaseResults || []).map(
                  (testCase: TestCase, index: number) => (
                    <TableRow key={testCase.testCaseId}>
                      <TableCell className="font-medium">
                        Test Case {index + 1}
                      </TableCell>
                      <TableCell>
                        {testCase.isPassed ? (
                          <Badge
                            variant="success"
                            className="flex w-fit items-center gap-1"
                          >
                            <Check className="h-3 w-3" />
                            Passed
                          </Badge>
                        ) : (
                          <Badge
                            variant="destructive"
                            className="flex w-fit items-center gap-1"
                          >
                            <X className="h-3 w-3" />
                            Failed
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {testCase.expectedOutput}
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {testCase.userOutput}
                      </TableCell>
                    </TableRow>
                  ),
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
