"use client";

import { skipToken } from "@reduxjs/toolkit/query";
import {
  AlertCircle,
  InfoIcon,
  Pencil,
  PlusIcon,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/core/common/alert";
import { Badge } from "@/components/core/common/badge";
import { Button } from "@/components/core/common/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/core/common/card";
import { Checkbox } from "@/components/core/common/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/core/common/dialog";
import { ScrollArea } from "@/components/core/common/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/core/common/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/core/common/tooltip";

import { useDownloadFileQuery } from "@/store/queries/minioStorage";
import {
  useCreateOrUpdateTestCaseMutation,
  useDeleteTestCaseByIdMutation,
  useGenerateMainResourceMutation,
  useGenerateTestCaseSpecMutation,
  useGetAllTestCaseByProblemIdQuery,
} from "@/store/queries/testcase";
import { CreateProblemTestCaseForm } from "./test-case-form";

import { useToast } from "@/components/core/common/use-toast";
import { BUCKET_TYPE } from "@/settings/bucketType";

export default function TestCaseManagement() {
  const { id } = useParams();
  const { toast } = useToast();
  const problemId = Array.isArray(id) ? id[0] : id;

  // RTK Query hooks for test cases
  const {
    data: fetchedTestCases,
    isLoading: isLoadingTestCases,
    refetch: refetchTestCases,
  } = useGetAllTestCaseByProblemIdQuery(problemId, {
    refetchOnMountOrArgChange: true,
  });

  // Get problem data to find the problem file name
  const { data: problemData } = useGetAllTestCaseByProblemIdQuery(problemId, {
    refetchOnMountOrArgChange: true,
  });

  const objectName = problemId + ".md" || null;
  const bucketName = BUCKET_TYPE.PROBLEMS;

  const {
    data: fileData,
    error: fileError,
    isFetching: isFetchingFile,
  } = useDownloadFileQuery(
    objectName ? { bucketName, objectName } : skipToken,
    {
      skip: !objectName,
    },
  );

  const [decodedFileContent, setDecodedFileContent] = useState<string | null>(
    null,
  );
  const [isProblemDescriptionValid, setIsProblemDescriptionValid] =
    useState(false);

  useEffect(() => {
    if (fileData instanceof Blob) {
      fileData
        .text()
        .then((text) => {
          console.log("Downloaded Markdown Content:", text);
          setDecodedFileContent(text);
          setIsProblemDescriptionValid(text.trim().length > 20);
        })
        .catch((err) => {
          console.error("Error decoding file content:", err);
          setDecodedFileContent(null);
          setIsProblemDescriptionValid(false);
        });
    } else {
      setDecodedFileContent(null);
      setIsProblemDescriptionValid(false);
    }
  }, [fileData]);

  const problemDescriptionError = fileError
    ? "Failed to load problem description"
    : !isProblemDescriptionValid && !isFetchingFile && objectName
      ? "Problem description is empty or insufficient"
      : null;

  // RTK Query mutations
  const [deleteTestCase] = useDeleteTestCaseByIdMutation();
  const [createOrUpdateTestCase] = useCreateOrUpdateTestCaseMutation();
  const [generateMainResource, { isLoading: isGeneratingMain }] =
    useGenerateMainResourceMutation();
  const [generateTestCaseSpec, { isLoading: isGeneratingSpec }] =
    useGenerateTestCaseSpecMutation();

  // Local state
  const [testCases, setTestCases] = useState<
    Array<{
      id?: string;
      inputData: string;
      expectedOutput: string;
      isPublic: boolean;
      source?: "manual" | "ai";
    }>
  >([]);

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editTestCase, setEditTestCase] = useState<null | {
    id?: string;
    index: number;
    data: {
      id?: string;
      inputData: string;
      expectedOutput: string;
      isPublic: boolean;
    };
  }>(null);

  // AI generation state
  const [generatedTestCases, setGeneratedTestCases] = useState<Array<{
    name: string;
    input: string;
    output: string;
  }> | null>(null);
  const [isGenerationDialogOpen, setIsGenerationDialogOpen] = useState(false);
  const [selectedGeneratedTests, setSelectedGeneratedTests] = useState<
    Record<string, boolean>
  >({});
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Derived state
  const isGenerating = isGeneratingMain || isGeneratingSpec;

  // Load test cases from API
  useEffect(() => {
    if (fetchedTestCases?.result) {
      setTestCases(
        fetchedTestCases.result.map((tc: any) => ({
          ...tc,
          source: "manual",
        })),
      );
    }
  }, [fetchedTestCases]);

  // Initialize selected tests when generated tests change
  useEffect(() => {
    if (generatedTestCases?.length) {
      const initialSelection = generatedTestCases.reduce(
        (acc, tc) => {
          acc[tc.name] = true;
          return acc;
        },
        {} as Record<string, boolean>,
      );
      setSelectedGeneratedTests(initialSelection);
      setIsGenerationDialogOpen(true);
    }
  }, [generatedTestCases]);

  // Handle adding a new test case manually
  const handleAddTestCase = (newTestCase: {
    id?: string;
    inputData: string;
    expectedOutput: string;
    isPublic: boolean;
  }) => {
    setTestCases((prev) => [...prev, { ...newTestCase, source: "manual" }]);
    setIsAddDialogOpen(false);
  };

  // Handle updating an existing test case
  const handleUpdateTestCase = (updatedTestCase: {
    id?: string;
    inputData: string;
    expectedOutput: string;
    isPublic: boolean;
  }) => {
    if (editTestCase !== null) {
      setTestCases((prev) =>
        prev.map((tc, i) =>
          i === editTestCase.index
            ? { ...updatedTestCase, source: "manual" }
            : tc,
        ),
      );
      setEditTestCase(null);
    }
  };

  // Handle deleting a test case
  const handleDeleteTestCase = async (testCaseId: string) => {
    try {
      await deleteTestCase(testCaseId).unwrap();
      setTestCases((prev) => prev.filter((tc) => tc.id !== testCaseId));
      toast({
        title: "Test case deleted",
        description: "The test case has been successfully deleted.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete test case",
        variant: "destructive",
      });
    }
  };

  // Generate test cases using AI
  const handleGenerateTestCases = async () => {
    if (!isProblemDescriptionValid || !decodedFileContent) {
      toast({
        title: "Error",
        description: "Problem description is not available or insufficient",
        variant: "destructive",
      });
      return;
    }

    setGenerationError(null);

    try {
      // Step 1: Generate main resource with problem description
      const mainResult = await generateMainResource({
        problemId,
        problemDescription: decodedFileContent, // Now we're sure this is a string, not null
      }).unwrap();
      // Step 2: Generate test case specifications
      const specResult = await generateTestCaseSpec({
        problemId,
        problemDescription: decodedFileContent,
      }).unwrap();

      // Set the generated test cases
      setGeneratedTestCases(specResult?.result.response.problemContent);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to generate test cases";
      setGenerationError(errorMessage);
      toast({
        title: "Generation Failed",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  // Reset generation state
  const resetGeneration = () => {
    setGeneratedTestCases(null);
    setGenerationError(null);
    setIsGenerationDialogOpen(false);
  };

  // Toggle selection of a generated test case
  const toggleTestSelection = (testName: string) => {
    setSelectedGeneratedTests((prev) => {
      const currentValue = prev[testName] || false;
      return {
        ...prev,
        [testName]: !currentValue,
      };
    });
  };

  // Add selected AI-generated test cases to the list
  const addSelectedGeneratedTests = async () => {
    const selectedTests =
      generatedTestCases?.filter((tc) => selectedGeneratedTests[tc.name]) || [];

    if (selectedTests.length === 0) {
      toast({
        title: "No test cases selected",
        description: "Please select at least one test case to add.",
      });
      return;
    }

    // Convert and add each selected test case
    for (const test of selectedTests) {
      try {
        const response = await createOrUpdateTestCase({
          problemId,
          inputData: test.input,
          expectedOutput: test.output,
          isPublic: false, // Default to public
        }).unwrap();

        if (response?.result?.id) {
          setTestCases((prev) => [
            ...prev,
            {
              id: response.result.id,
              inputData: test.input,
              expectedOutput: test.output,
              isPublic: true,
              source: "ai",
            },
          ]);
        }
      } catch (error) {
        toast({
          title: "Error",
          description: `Failed to add test case: ${test.name}`,
          variant: "destructive",
        });
      }
    }

    resetGeneration();
    toast({
      title: "Test cases added",
      description: `${selectedTests.length} AI-generated test cases have been added.`,
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Test Cases</CardTitle>
            <CardDescription>
              Manage test cases for this problem
            </CardDescription>
          </div>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              onClick={() => refetchTestCases()}
              disabled={isLoadingTestCases}
            >
              <RefreshCw
                className={`mr-2 h-4 w-4 ${isLoadingTestCases ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div>
                    <Button
                      variant="secondary"
                      onClick={handleGenerateTestCases}
                      disabled={
                        isGenerating ||
                        !isProblemDescriptionValid ||
                        isFetchingFile
                      }
                      className={!isProblemDescriptionValid ? "opacity-70" : ""}
                    >
                      {isGenerating ? (
                        <>
                          <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 h-4 w-4" />
                          Generate with AI
                        </>
                      )}
                    </Button>
                  </div>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs p-3">
                  {problemDescriptionError ? (
                    <div className="flex items-start space-x-2">
                      <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-destructive" />
                      <div>
                        <p className="font-medium text-destructive">
                          Problem description is insufficient
                        </p>
                        <p className="mt-1 text-sm">
                          Please update the problem description with detailed
                          information to enable AI test case generation.
                        </p>
                      </div>
                    </div>
                  ) : !isProblemDescriptionValid ? (
                    <div className="flex items-start space-x-2">
                      <InfoIcon className="mt-0.5 h-4 w-4 flex-shrink-0" />
                      <div>
                        <p className="font-mediu">
                          AI generation requires a detailed problem description
                        </p>
                        <p className="mt-1 text-sm">
                          Update the problem description with comprehensive
                          details to enable this feature.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start space-x-2">
                      <Sparkles className="mt-0.5 h-4 w-4 flex-shrink-0 text-purple-500" />
                      <div>
                        <p className="font-medium text-purple-600">
                          Generate test cases with AI
                        </p>
                        <p className="mt-1 text-sm">
                          Create test cases automatically based on the problem
                          description.
                        </p>
                      </div>
                    </div>
                  )}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <PlusIcon className="mr-2 h-4 w-4" /> Add Test Case
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Create New Test Case</DialogTitle>
                </DialogHeader>
                <CreateProblemTestCaseForm
                  onCancel={() => setIsAddDialogOpen(false)}
                  onSave={handleAddTestCase}
                />
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {problemDescriptionError && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Warning</AlertTitle>
              <AlertDescription>
                {problemDescriptionError}. AI test case generation is disabled.
                <span className="mt-1 block font-medium">
                  Please update the problem description with detailed
                  information to enable this feature.
                </span>
              </AlertDescription>
            </Alert>
          )}

          {isLoadingTestCases ? (
            <div className="flex justify-center py-8">
              <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Input Data</TableHead>
                  <TableHead>Expected Output</TableHead>
                  <TableHead>Visibility</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {testCases.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-8 text-center text-muted-foreground"
                    >
                      No test cases available. Add manually or generate with AI.
                    </TableCell>
                  </TableRow>
                ) : (
                  testCases.map((testCase, index) => (
                    <TableRow key={testCase.id || index}>
                      <TableCell className="max-w-[200px] truncate font-mono">
                        {testCase.inputData}
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate font-mono">
                        {testCase.expectedOutput}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={testCase.isPublic ? "default" : "secondary"}
                        >
                          {testCase.isPublic ? "Public" : "Private"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {testCase.source === "ai" ? (
                          <Badge
                            variant="outline"
                            className="border-purple-200 bg-purple-50 text-purple-700"
                          >
                            <Sparkles className="mr-1 h-3 w-3" /> AI Generated
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="border-blue-200 bg-blue-50 text-blue-700"
                          >
                            Manual
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() =>
                                setEditTestCase({
                                  id: testCase.id,
                                  index,
                                  data: testCase,
                                })
                              }
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          {editTestCase && editTestCase.index === index && (
                            <DialogContent className="sm:max-w-[600px]">
                              <DialogHeader>
                                <DialogTitle>Edit Test Case</DialogTitle>
                              </DialogHeader>
                              <CreateProblemTestCaseForm
                                initialValues={editTestCase.data}
                                onSave={handleUpdateTestCase}
                              />
                            </DialogContent>
                          )}
                        </Dialog>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            testCase.id && handleDeleteTestCase(testCase.id)
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* AI Test Case Generation Dialog */}
      <Dialog
        open={isGenerationDialogOpen}
        onOpenChange={(open) => {
          if (!open) resetGeneration();
          setIsGenerationDialogOpen(open);
        }}
      >
        <DialogContent className="max-h-[90vh] sm:max-w-[800px]">
          <DialogHeader>
            <DialogTitle>AI-Generated Test Cases</DialogTitle>
          </DialogHeader>

          {generationError ? (
            <Alert variant="destructive">
              <AlertTitle>Generation Failed</AlertTitle>
              <AlertDescription>{generationError}</AlertDescription>
            </Alert>
          ) : (
            <>
              <div className="mb-2 flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  Select the test cases you want to add to your problem
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const allSelected = Object.values(
                        selectedGeneratedTests,
                      ).every(Boolean);
                      const newSelection =
                        generatedTestCases?.reduce(
                          (acc, tc) => {
                            acc[tc.name] = !allSelected;
                            return acc;
                          },
                          {} as Record<string, boolean>,
                        ) || {};
                      setSelectedGeneratedTests(newSelection);
                    }}
                  >
                    {Object.values(selectedGeneratedTests).every(Boolean)
                      ? "Deselect All"
                      : "Select All"}
                  </Button>
                </div>
              </div>

              <ScrollArea className="h-[400px] rounded-md border">
                <div className="space-y-4 p-4">
                  {generatedTestCases?.map((testCase, index) => (
                    <div
                      key={testCase.name}
                      className={`rounded-lg border p-4 transition-colors duration-200 ${
                        selectedGeneratedTests[testCase.name]
                          ? "border-purple-300 bg-purple-50"
                          : "border-gray-200"
                      }`}
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`test-${testCase.name}`}
                            checked={
                              selectedGeneratedTests[testCase.name] || false
                            }
                            onCheckedChange={() =>
                              toggleTestSelection(testCase.name)
                            }
                          />
                          <label
                            htmlFor={`test-${testCase.name}`}
                            className="cursor-pointer text-sm font-medium"
                          >
                            Test Case: {testCase.name}
                          </label>
                        </div>
                        <Badge
                          variant="outline"
                          className="border-purple-200 bg-purple-50 text-purple-700"
                        >
                          <Sparkles className="mr-1 h-3 w-3" /> AI Generated
                        </Badge>
                      </div>

                      <div className="mt-2 grid grid-cols-2 gap-4">
                        <div>
                          <div className="mb-1 text-xs font-medium text-muted-foreground">
                            Input:
                          </div>
                          <div className="whitespace-pre-wrap rounded border bg-gray-50 p-2 font-mono text-sm">
                            {testCase.input}
                          </div>
                        </div>
                        <div>
                          <div className="mb-1 text-xs font-medium text-muted-foreground">
                            Expected Output:
                          </div>
                          <div className="whitespace-pre-wrap rounded border bg-gray-50 p-2 font-mono text-sm">
                            {testCase.output}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              <div className="mt-4 flex justify-end space-x-2">
                <Button variant="outline" onClick={resetGeneration}>
                  Cancel
                </Button>
                <Button onClick={addSelectedGeneratedTests}>
                  Add Selected Test Cases
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
