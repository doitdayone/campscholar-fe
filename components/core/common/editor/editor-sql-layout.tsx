"use client";

import type React from "react";

import "@/styles/globals.css";
import { EyeOpenIcon, ReloadIcon } from "@radix-ui/react-icons";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "sonner";

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/core/common/drawer";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/core/common/resizable";
import { Tabs, TabsContent } from "@/components/core/common/tabs";

import "katex/dist/katex.min.css";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/core/common/tooltip";

import { useEditorCollapse } from "@/hooks/useEditorCollapse";
import { useThemesLoader } from "@/hooks/useThemeLoader";
import type {
  Language,
  Problem,
  SubmissionHistory,
  TestCase,
} from "@/types/submitsion";
import { cn } from "@/utils/cn";

import { useIsExamMode } from "@/hooks/useIsExamMode";
import {
  useGetSubmissionHistoriesQuery,
  useSubmitSqlCodeMutation,
} from "@/store/queries/grade";
import Back from "../back";
import { Badge } from "../badge";
import { Button } from "../button";
import { RecentSubmissionCard } from "../submit/recent-submissions";
import CodeEditor from "./code-editor";
import { EditorSkeleton } from "./editor-skeleton";
import { ErrorDisplay } from "./sql-extension/ErrorCard";
import { SQLSubmissionDetails } from "./sql-extension/sql-submission-details";

// Import the SQL submission hooks

export default function EditorSQLComponent({
  details,
  slot,
  tags,
  testCases,
  languages,
}: {
  details: Problem;
  tags: string[];
  slot: React.ReactNode;
  testCases: TestCase[];
  languages: Language[];
}) {
  const isExamMode = useIsExamMode();
  const { isCollapsed, ref, collapse, expand } = useEditorCollapse();
  const {
    isCollapsed: isCollapsed2,
    ref: ref2,
    collapse: collapse2,
    expand: expand2,
  } = useEditorCollapse();

  const { themes, loading } = useThemesLoader();
  const router = useRouter();
  const [code, setCode] = useState<string>("");

  const [panelTestcaseSize, setPanelTestcaseSize] = useState(20);
  // Redux user info
  const [userID, setUserId] = useState<string | null>(null);
  const userData = useSelector((state: any) => state.user);

  const [openDrawer, setOpenDrawer] = useState(false);
  const [submissionError, setSubmissionError] = useState<string>("");
  const [submissionId, setSubmissionId] = useState<number | null>(null);
  const [submissionData, setSubmissionData] = useState<any | null>(null);

  // Use the SQL submission hooks
  const [submitSqlCode, { isLoading: isSubmitting }] =
    useSubmitSqlCodeMutation();

  const {
    data: submissionHistories,
    isLoading: isLoadingHistories,
    refetch: refetchSubmissionHistories,
  } = useGetSubmissionHistoriesQuery(
    {
      userId: userID!,
      problemId: details.id,
    },
    {
      skip: !userID,
    },
  );

  useEffect(() => {
    setUserId(userData.userId);
  }, [userData]);

  const handleSubmitCode = async (language: string, problemId: string) => {
    if (!language) {
      toast.error("Please select a language.");
      return;
    }

    if (ref2.current) {
      ref2.current.resize(60);
    }

    setSubmissionError("");
    setSubmissionData(null);

    try {
      const response = await submitSqlCode({
        userId: userID,
        problemId: problemId,
        submissionCode: code,
        language: Number(language),
        name: "SQL Submission",
      }).unwrap();

      if (response.success) {
        toast.success("SQL query executed successfully!");
        if (response.result?.error) {
          setSubmissionError(response.result.error);
        } else {
          setSubmissionData(response);
        }
      } else {
        toast.error("Query execution failed.");
        setSubmissionError(
          response.message || "An error occurred during execution",
        );
      }
    } catch (error: any) {
      console.error("Error executing SQL code:", error);
      toast.error("Error occurred during execution. Please try again.");
      setSubmissionError(error.message || "An unexpected error occurred");
    }
  };

  const handleDrawerOpen = (isOpen: boolean) => {
    setOpenDrawer(isOpen);
    if (isOpen) {
      refetchSubmissionHistories();
    }
  };

  return (
    <TooltipProvider delayDuration={0}>
      <ResizablePanelGroup
        className={cn(
          "max-w-screen relative max-h-[calc(100vh-3.55rem)] min-h-[93svh] w-full border",
        )}
        direction="horizontal"
      >
        <ResizablePanel
          ref={ref}
          collapsible
          className={cn("w-full")}
          defaultSize={40}
          maxSize={60}
          minSize={30}
          style={{ overflow: "hidden" }}
        >
          <div>
            <div className="overflow-auto p-4">
              <div className="flex w-full min-w-56 flex-col gap-1 space-y-2">
                {!isExamMode && <Back />}
                <div className="flex items-center justify-between">
                  <h1 className="text-2xl font-bold">{details.name}</h1>
                  <Badge className="text-xs" variant="secondary">
                    {details.difficultyLevel
                      ? details.difficultyLevel.charAt(0) +
                        details.difficultyLevel.slice(1).toLowerCase()
                      : ""}
                  </Badge>
                </div>
                <div className="flex items-center justify-start gap-2">
                  <div className="text-xs text-accent-foreground">
                    <span>Tags:</span>
                  </div>
                  {tags.map((tag) => (
                    <Badge
                      key={tag}
                      className={cn(
                        "text-xs",
                        "bg-accent-background",
                        "text-accent-foreground",
                        "hover:underline",
                        "hover:cursor-pointer",
                      )}
                      variant="outline"
                      onClick={() =>
                        router.push(
                          `/platform/problems?tag=${tag.toLowerCase()}`,
                        )
                      }
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
                <div className="max-h-[80vh] pr-2 sm:max-h-[60vh] md:max-h-[80vh] lg:max-h-[80vh]">
                  {slot}
                </div>
              </div>
            </div>
          </div>
        </ResizablePanel>
        <div className="border-secondary-muted flex flex-col items-center justify-center border-r dark:border-r dark:border-neutral-800">
          <Tooltip>
            <TooltipTrigger>
              <ResizableHandle
                withHandle
                className={cn(
                  {
                    "z-50 translate-x-2 transform": isCollapsed,
                  },
                  "cursor-col-resize",
                )}
                onClickCapture={() => {
                  if (isCollapsed) {
                    expand();
                  } else {
                    // collapse();
                  }
                }}
              />
            </TooltipTrigger>
            <TooltipContent>
              <p>Resize</p>
            </TooltipContent>
          </Tooltip>
        </div>
        <ResizablePanel className="w-[70dvw] max-w-screen-2xl" defaultSize={75}>
          <ResizablePanelGroup className="w-full" direction="vertical">
            {/*  Code Editor Section */}
            <ResizablePanel
              className="min-w-full"
              defaultSize={80}
              minSize={40}
            >
              <div className="flex h-full w-full items-center justify-center">
                {loading && <EditorSkeleton />}
                {!loading && (
                  <CodeEditor
                    code={code}
                    error={submissionError}
                    handleFinalSubmitCode={handleSubmitCode} // Use the same function for both submit and run
                    handleSubmitCode={handleSubmitCode}
                    languages={languages}
                    problemId={details.id}
                    setCode={setCode}
                    setSubmissionId={setSubmissionId as any}
                    submissionId={submissionId}
                    submissionLoading={isSubmitting}
                    themes={themes}
                    codeTemplate={""}
                  />
                )}
              </div>
            </ResizablePanel>
            <Tooltip>
              <TooltipTrigger>
                <ResizableHandle
                  withHandle
                  className={cn(
                    {
                      "z-50 mb-2 translate-x-2 transform": isCollapsed2,
                    },
                    "cursor-row-resize",
                  )}
                  onClickCapture={() => {
                    if (isCollapsed2) {
                      expand2();
                    }
                  }}
                />
              </TooltipTrigger>
              <TooltipContent sideOffset={10}>
                <p>Resize</p>
              </TooltipContent>
            </Tooltip>
            {/* Results Section */}
            <ResizablePanel
              ref={ref2}
              collapsible
              className="backdrop-blur-3xl backdrop-filter"
              collapsedSize={0}
              defaultSize={panelTestcaseSize}
              maxSize={90}
              minSize={0}
              style={{
                overflow: "auto",
              }}
              onCollapse={collapse2}
            >
              <div className="h-100 mx-5 my-4 space-y-4 overflow-auto">
                <div className="flex items-center">
                  <div className="text-lg font-bold">
                    {isSubmitting && (
                      <div className="flex items-center gap-2">
                        <div className="text-lg font-bold text-yellow-500">
                          Executing Query
                        </div>
                        <ReloadIcon className="h-6 w-6 animate-spin" />
                      </div>
                    )}
                    {!isSubmitting && !submissionData && !submissionError && (
                      <span>SQL Query Results</span>
                    )}
                  </div>
                  {!isExamMode && (
                    <div className="ml-auto flex min-w-0 items-center space-x-4">
                      <Drawer open={openDrawer} onOpenChange={handleDrawerOpen}>
                        <DrawerTrigger asChild>
                          <Button
                            className="flex scale-90 gap-2"
                            variant="outline"
                          >
                            <EyeOpenIcon className="h-4 w-4" />
                            <span>View Submissions</span>
                          </Button>
                        </DrawerTrigger>
                        <DrawerContent>
                          <DrawerHeader>
                            <DrawerTitle>
                              Your Recent SQL Submissions
                            </DrawerTitle>
                            <DrawerDescription>
                              See your submissions detail both code and
                              analysis.
                            </DrawerDescription>
                          </DrawerHeader>
                          <div className="mx-6 flex flex-col gap-4">
                            <Tabs
                              className={cn(
                                "max-h-96 w-full overflow-y-scroll",
                              )}
                              defaultValue="problem"
                            >
                              <TabsContent value="problem">
                                {submissionHistories?.length === 0 ? (
                                  <div className="text-center text-gray-500">
                                    No submissions yet
                                  </div>
                                ) : (
                                  <ul className="grid grid-flow-row grid-cols-3 gap-4">
                                    {submissionHistories?.map(
                                      (submission: SubmissionHistory) => (
                                        <RecentSubmissionCard
                                          key={submission.id}
                                          submission={submission}
                                        />
                                      ),
                                    )}
                                  </ul>
                                )}
                              </TabsContent>
                            </Tabs>
                          </div>
                          <DrawerFooter className={cn("mt-4 w-full")}>
                            <DrawerClose>
                              <Button className="w-full" variant="outline">
                                Done
                              </Button>
                            </DrawerClose>
                          </DrawerFooter>
                        </DrawerContent>
                      </Drawer>
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-x-2 gap-y-4">
                  <ErrorDisplay errorMessage={submissionError} />
                  {submissionData && (
                    <SQLSubmissionDetails
                      errorMessage={submissionError}
                      submissionData={submissionData}
                    />
                  )}
                </div>
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </TooltipProvider>
  );
}
