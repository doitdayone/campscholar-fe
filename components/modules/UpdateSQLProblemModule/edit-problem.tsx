"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Editor as MonacoEditor } from "@monaco-editor/react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/core/common/alert-dialog";
import { Button } from "@/components/core/common/button";
import { Card, CardContent } from "@/components/core/common/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/core/common/form";
import { Input } from "@/components/core/common/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/core/common/select";
import { Skeleton } from "@/components/core/common/skeleton";
import { Switch } from "@/components/core/common/switch";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/core/common/tabs";

import Back from "@/components/core/common/back";
import Editor from "@/components/core/common/editor/rich-text/editor";
import { BUCKET_TYPE } from "@/settings/bucketType";
import { useDownloadFileQuery } from "@/store/queries/minioStorage";
import {
  useCreateSchemaResourceMutation,
  useGetProblemByIdQuery,
  useInsertDataResourceMutation,
  useUpdateProblemMutation,
} from "@/store/queries/problem";
import { skipToken } from "@reduxjs/toolkit/query";
import CategorySelectionPopup from "../CreateProblemModule/category-form";
import DataRecordManager from "./data-record-manager";
import SqlEditor from "./sql-editor";

const problemFormSchema = z.object({
  title: z
    .string()
    .min(2, { message: "Title must be at least 2 characters." })
    .max(100, { message: "Title must not be longer than 100 characters." }),
  difficulty: z
    .enum(["Easy", "Medium", "Hard"])
    .refine((value) => value !== undefined, {
      message: "Difficulty must be selected.",
    }),
  categories: z
    .array(z.string())
    .min(1, "At least one category must be selected"),
  isPublic: z.boolean().default(true),
  sqlQuery: z.string().optional(),
  prompt: z.string().optional(),
});

type ProblemFormValues = z.infer<typeof problemFormSchema>;

export default function EditSQLProblemModule() {
  const { id } = useParams();
  const problemId = Array.isArray(id) ? id[0] : id;

  // State management
  const [activeTab, setActiveTab] = useState("basic-info");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [hasExistingData, setHasExistingData] = useState(false);
  const [showBackupDialog, setShowBackupDialog] = useState(false);
  const [difficultyValue, setDifficultyValue] = useState<
    "Easy" | "Medium" | "Hard"
  >("Easy");
  const [sqlSolution, setSqlSolution] = useState<string>("");
  const [promptContent, setPromptContent] = useState<string>("");
  // RTK Query hooks
  const {
    data: problem,
    isLoading,
    refetch: refetchProblem,
  } = useGetProblemByIdQuery(problemId);
  const [updateProblem] = useUpdateProblemMutation();
  const [createSchemaResource] = useCreateSchemaResourceMutation();
  const [insertDataResource] = useInsertDataResourceMutation();

  const bucketName = BUCKET_TYPE.PROBLEMS;
  const objectName = problem?.result?.problemFileName;

  const handleUpdateDataRecord = async (sqlRaw: string) => {
    try {
      var res = await insertDataResource({
        problemId,
        sqlRaw,
      }).unwrap();

      toast.success("Updated data record successfully.");
      await refetchProblem();
    } catch (error) {
      toast.error("Failed to create schema.");
    }
  };

  const onSaveState = async (databaseState: string) => {
    try {
      await updateProblem({
        id: problemId,
        name: form.getValues("title"),
        difficultyLevel: difficultyValue,
        CategoryIds: selectedCategories,
        isPublic: form.getValues("isPublic"),
        sqlCommand: form.getValues("sqlQuery"),
        sqlSolution: sqlSolution,
        type: "SQL",
        prompt: form.getValues("prompt"),
        ...(databaseState !== undefined && { databaseState, sqlCommand: null }),
      }).unwrap();

      toast.success("Database state saved successfully and SQL Command reset.");

      await refetchProblem();
    } catch (error) {
      toast.error("Failed to save database state.");
    }
  };

  // Form setup
  const form = useForm<ProblemFormValues>({
    resolver: zodResolver(problemFormSchema),
    defaultValues: {
      title: "",
      difficulty: "Easy",
      categories: [],
      isPublic: true,
      sqlQuery: "",
      prompt: "",
    },
  });

  const handleCreateSchemaResource = async (sqlRaw: string) => {
    try {
      var res = await createSchemaResource({
        problemId,
        sqlRaw,
      }).unwrap();

      if (res?.success == false) {
        toast.error("Failed to create schema.");
        return;
      }
      toast.success("Schema created successfully.");
      await refetchProblem();
    } catch (error) {
      toast.error("Failed to create schema.");
    }
  };

  const {
    data: fileData,
    error: fileError,
    isFetching,
  } = useDownloadFileQuery(
    objectName ? { bucketName, objectName } : skipToken,
    {
      skip: !objectName,
    },
  );
  useEffect(() => {
    setTimeout(() => {
      if (fileData && fileData instanceof Blob) {
        fileData.text().then((text) => {
          console.log("Downloaded Markdown Content:", text);
          form.setValue("prompt", text);
          setPromptContent(text);
          console.log(form.getValues());
        });
      }
    }, 50);
  }, [fileData, form]);

  if (fileError) {
    console.error("Error downloading file:", fileError);
  }

  if (isFetching) {
    console.log("Downloading file...");
  }

  // Load problem data when available
  useEffect(() => {
    if (problem && problem.result) {
      const problemData = problem.result;

      // Set difficulty value separately to ensure it's updated
      const difficulty = problemData.difficultyLevel as
        | "Easy"
        | "Medium"
        | "Hard";
      setDifficultyValue(difficulty);

      // Reset form with all values
      form.reset({
        prompt: promptContent,
        title: problemData.name,
        difficulty: difficulty,
        categories:
          problemData.categories?.map((cat: { id: any }) => cat.id) || [],
        isPublic: problemData.isPublic,
        sqlQuery: problemData.sqlCommand || "",
      });

      // Set categories separately
      setSelectedCategories(
        problemData.categories?.map((cat: { id: any }) => cat.id) || [],
      );
      setHasExistingData(!!problemData.dataRecord);

      // Set SQL solution
      setSqlSolution(problemData.sqlSolution || "");
    }
  }, [problem, form]);

  // Handle tab changes with validation
  const handleTabChange = (value: string) => {
    if (value === "sql-editor" && activeTab === "basic-info") {
      const isValid = form.trigger(["title", "categories"]);

      const difficultyValue = form.getValues("difficulty") || "Medium";
      if (!isValid || !difficultyValue) {
        toast.error("Please complete all required fields in Basic Information");
        return;
      }
    }

    if (value === "data-records" && activeTab === "sql-editor") {
      // if (!sqlQuery.trim()) {
      //   toast.error("Please provide SQL query before managing data records")
      //   return
      // }
      // refetchTables()
    }

    setActiveTab(value);
  };

  // Handle SQL export with confirmation
  const handleExportSql = async () => {
    if (hasExistingData) {
      setShowBackupDialog(true);
    } else {
      proceedWithExport();
    }
  };

  const proceedWithExport = async () => {
    try {
      toast.success("SQL exported successfully");
      setHasExistingData(false);
    } catch (error) {
      toast.error("Failed to export SQL");
    }
    setShowExportDialog(false);
    setShowBackupDialog(false);
  };

  // Handle form submission
  const onSubmit = async (data: ProblemFormValues) => {
    try {
      await updateProblem({
        id: problemId,
        name: data.title,
        difficultyLevel: difficultyValue,
        CategoryIds: selectedCategories,
        isPublic: data.isPublic,
        type: "SQL",
        databaseState: problem?.result?.databaseState,
        sqlCommand: problem?.result?.sqlCommand,
        dataRecord: problem?.result?.dataRecord,
        sqlSolution: sqlSolution || problem?.result?.sqlSolution,
        prompt: form.getValues("prompt"),
      }).unwrap();

      toast.success("Problem updated successfully");
    } catch (error) {
      toast.error("Failed to update problem");
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto py-6">
        <div className="mb-6 h-8 w-48">
          <Skeleton className="h-full w-full" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6">
      <Back />

      <h1 className="mb-6 text-2xl font-bold">Edit SQL Problem</h1>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="mb-6 grid w-full grid-cols-3">
          <TabsTrigger value="basic-info">Basic Information</TabsTrigger>
          <TabsTrigger value="sql-editor">SQL Editor</TabsTrigger>
          <TabsTrigger value="data-records">Data Records</TabsTrigger>
        </TabsList>

        <TabsContent value="basic-info">
          <Card>
            <CardContent className="pt-6">
              <Form {...form}>
                <form
                  className="space-y-6"
                  onSubmit={form.handleSubmit(onSubmit)}
                >
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. Retrieve Top Performing Employees"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          A clear, concise title for your SQL problem
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Using separate state for difficulty */}
                  <FormItem>
                    <FormLabel>Difficulty</FormLabel>
                    <Select
                      value={difficultyValue || "Medium"}
                      onValueChange={(value) =>
                        setDifficultyValue(value as "Easy" | "Medium" | "Hard")
                      }
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select difficulty level" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Easy">Easy</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Hard">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      The difficulty level of this SQL problem
                    </FormDescription>
                  </FormItem>

                  <FormField
                    control={form.control}
                    name="categories"
                    render={() => (
                      <FormItem>
                        <FormLabel>Categories</FormLabel>
                        <FormControl>
                          <div className="space-y-4">
                            <CategorySelectionPopup
                              selectedCategories={selectedCategories}
                              setSelectedCategories={setSelectedCategories}
                            />
                          </div>
                        </FormControl>
                        <FormDescription>
                          Select categories like "Joins", "Aggregates", etc.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="prompt"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Problem Description</FormLabel>
                        <FormControl>
                          <Editor
                            content={form.watch("prompt") || ""}
                            placeholder="Enter the prompt here..."
                            onChange={(value) => field.onChange(value)}
                          />
                        </FormControl>
                        <FormDescription>
                          Describe the problem and what the user needs to do
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormItem>
                    <FormLabel>SQL Solution</FormLabel>
                    <div className="overflow-hidden rounded-md border">
                      <MonacoEditor
                        height="370px"
                        defaultLanguage="mssql"
                        defaultValue={sqlSolution}
                        onChange={(value) => setSqlSolution(value || "")}
                        options={{
                          minimap: { enabled: false },
                          scrollBeyondLastLine: false,
                        }}
                      />
                    </div>
                    <FormDescription>
                      Enter the correct SQL solution for this problem.
                    </FormDescription>
                  </FormItem>

                  <FormField
                    control={form.control}
                    name="isPublic"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Public</FormLabel>
                          <FormDescription>
                            Make this problem publicly accessible to all users
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <Button type="submit">Save Information</Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sql-editor">
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-4">
                {problem?.result && (
                  <SqlEditor
                    problemId={problemId}
                    databaseState={problem?.result.databaseState ?? ""}
                    isOutDate={
                      problem?.result?.databaseState != null &&
                      problem?.result?.sqlCommand == null
                    }
                    onSaveState={onSaveState}
                    onCreateSchemaResource={handleCreateSchemaResource}
                  />
                )}

                <div className="rounded-md bg-muted p-4">
                  <h3 className="mb-2 font-medium">Important Notes:</h3>
                  <ul className="list-inside list-disc space-y-1 text-sm">
                    <li>
                      Exporting will create the database structure for this
                      problem
                    </li>
                    <li>Any existing tables will be deleted and recreated</li>
                    <li>
                      Make sure your SQL syntax is correct before exporting
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data-records">
          <Card>
            <CardContent className="pt-6">
              {problem?.result?.sqlCommand ? (
                <DataRecordManager
                  sqlSchema={problem?.result?.sqlCommand}
                  sqlInserts={problem?.result?.dataRecord}
                  onExportQueries={handleUpdateDataRecord}
                ></DataRecordManager>
              ) : (
                <div className="py-12 text-center">
                  <h3 className="mb-2 text-lg font-medium">
                    No Tables Available
                  </h3>
                  <p className="mb-4 text-muted-foreground">
                    You need to export your SQL schema from the SQL Editor tab
                    first.
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => handleTabChange("sql-editor")}
                  >
                    Go to SQL Editor
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Export Confirmation Dialog */}
      <AlertDialog open={showExportDialog} onOpenChange={setShowExportDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Export SQL Schema</AlertDialogTitle>
            <AlertDialogDescription>
              Exporting will delete the current tables and recreate them. Are
              you sure you want to proceed?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleExportSql}>
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Backup Dialog */}
      <AlertDialog open={showBackupDialog} onOpenChange={setShowBackupDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Existing Data Will Be Lost</AlertDialogTitle>
            <AlertDialogDescription>
              Updating the database will delete current data records. Would you
              like to download a backup of your data first?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex flex-col gap-2 sm:flex-row">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button
              variant="outline"
              onClick={() => {
                // Download backup logic would go here
                toast.success("Backup downloaded");
              }}
            >
              Download Backup
            </Button>
            <AlertDialogAction onClick={proceedWithExport}>
              Proceed Without Backup
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
