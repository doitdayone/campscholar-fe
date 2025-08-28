"use client";

import { Badge } from "@/components/core/common/badge";
import { Button } from "@/components/core/common/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/core/common/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/core/common/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/core/common/dropdown-menu";
import { Input } from "@/components/core/common/input";
import { Separator } from "@/components/core/common/separator";
import {
  Topic,
  useGetTopicByIdQuery,
  useRemoveProblemFromTopicMutation,
  useUpdateTopicMutation,
} from "@/store/queries/topic";
import { TopicMode } from "@/types";
import formatDateTime from "@/utils/dateTime";
import { Label } from "@radix-ui/react-label";
import {
  BookOpen,
  CheckCircle,
  CircleX,
  Edit2,
  MoreVertical,
  Plus,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import ImportProblemsToTopicForm from "./ImportProblemsIntoTopic";

export default function TopicDetailsPage() {
  const instructorId = useSelector((state: any) => state.user.userId);
  const { id } = useParams();
  const topicId = Array.isArray(id) ? id[0] : id;
  const [refreshTopic, setRefreshTopic] = useState(false);
  const {
    data: topicData,
    isLoading: isTopicLoading,
    refetch,
  } = useGetTopicByIdQuery(topicId, {
    refetchOnMountOrArgChange: true,
  });

  const topic: Topic = {
    ...topicData?.result!,
  };

  const [updateTopic, { isLoading, error }] = useUpdateTopicMutation();
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [topicName, setTopicName] = useState(topic.name);
  const [editName, setEditName] = useState(topic.name);
  const [isDialogAddOpen, setIsDialogAddOpen] = useState(false);
  const [removeProblem] = useRemoveProblemFromTopicMutation();

  const handleSaveName = async () => {
    if (!editName || !editName.trim()) {
      toast.error("Topic name cannot be empty!");
      return;
    }
    
  
    try {
      const updatedData = {
        id: topic.id,
        name: editName,
        isExamMode: topic.isExamMode,
      };
  
      await updateTopic(updatedData).unwrap();
      setTopicName(editName);
      setIsDialogOpen(false);
    } catch (err) {
      toast("Error updating topic name. Please try again!");
    }
  };
  

  return (
    <div className="flex-1 space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-3xl font-bold">
            {isTopicLoading ? "Loading..." : topicName || topic.name}
          </h3>
        </div>
      </div>

      <Separator />

      <div className="max-w-[100%]">
        <div className="min-h-screen bg-background p-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card className="h-full">
                <CardHeader className="flex w-full items-center justify-between">
                  <div className="flex flex-grow items-center gap-80">
                    <div>
                      <CardTitle>Problem</CardTitle>
                      <CardDescription>
                        Click on a problem to view details
                      </CardDescription>
                    </div>
                    <Dialog
                      open={isDialogAddOpen}
                      onOpenChange={setIsDialogAddOpen}
                    >
                      <DialogTrigger asChild>
                        <Button
                          disabled={
                            topic.isExamMode && topic.problems.length > 0
                          }
                          className="flex items-end gap-2"
                        >
                          <Plus className="h-4 w-4" />
                          Import Problems
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-h-[85dvh] max-w-4xl overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>Select Problems for Topic</DialogTitle>
                        </DialogHeader>
                        <ImportProblemsToTopicForm
                          topicMode={
                            topic.isExamMode
                              ? TopicMode.ExamMode
                              : TopicMode.PracticeMode
                          }
                          onImportSuccess={() => {
                            setIsDialogAddOpen(false); // ✅ Đóng popup
                            refetch(); // ✅ Gọi API fetch lại danh sách problem ngay
                          }}
                        />
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {isTopicLoading ? (
                      <p>Loading topic...</p>
                    ) : (
                      topic.problems.map((problem) => (
                        <Card key={problem.id} className="border border-muted">
                          <CardHeader className="p-4 pb-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center justify-start gap-[10px]">
                                <Link
                                  href={`/practice/problem/${problem.id}`}
                                  className="font-medium text-primary hover:underline"
                                >
                                  {problem.name}
                                </Link>
                                {problem.createdBy === instructorId ? (
                                  <Badge variant="warning">Owner</Badge>
                                ) : (
                                  <></>
                                )}
                                <Badge variant="success">
                                  {problem.point} point
                                </Badge>
                              </div>
                              <div className="flex items-center space-x-2">
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button
                                      variant="outline"
                                      className="h-8 w-8 p-0"
                                    >
                                      <span className="sr-only">Open menu</span>
                                      <MoreVertical className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem
                                      onSelect={() =>
                                        router.push(
                                          `/practice/problem/${problem.id}`,
                                        )
                                      }
                                    >
                                      View
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onSelect={async () => {
                                        try {
                                          await removeProblem({
                                            topicId,
                                            problemId: problem.id,
                                          }).unwrap();
                                          refetch();
                                        } catch (err) {
                                          toast.error(
                                            "Failed to remove problem. Please try again.",
                                          );

                                          console.error("Remove error:", err);
                                        }
                                      }}
                                      className="text-orange-600"
                                    >
                                      Remove
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>
                            </div>
                          </CardHeader>
                        </Card>
                      ))
                    )}
                    {topic.isExamMode && (
                      <div className="mt-4 rounded-md border border-amber-200 bg-amber-50 p-3 text-amber-700 dark:border-amber-900/50 dark:bg-amber-900/20 dark:text-amber-400">
                        <p className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4" />
                          <span>
                            <strong>Note:</strong> In Exam Mode Topic, problems
                            can only be imported once.
                          </span>
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
            <div className="space-y-6">
              {isTopicLoading ? (
                <p>Loading topic information...</p>
              ) : (
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>{topicName || topic.name}</CardTitle>
                      <Dialog
                        open={isDialogOpen}
                        onOpenChange={setIsDialogOpen}
                      >
                        <DialogTrigger asChild>
                          <Button variant="outline" size="icon">
                            <Edit2 className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Edit Topic Name</DialogTitle>
                          </DialogHeader>
                          <div className="grid gap-4 py-4">
                            <Input
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              placeholder="Enter new topic name"
                            />
                            <Button
                              onClick={handleSaveName}
                              disabled={isLoading}
                            >
                              {isLoading ? "Saving..." : "Save"}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                    <CardDescription>Topic Information</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span>
                        Updated Date: {formatDateTime(topic.updatedDate ?? "")}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <BookOpen className="h-4 w-4" />
                      <span>Total Problems: {topic.numberOfProblems ?? 0}</span>
                    </div>
                    {topic.isExamMode ? (
                      <div className="flex items-center gap-2 text-sm text-green-500">
                        <CheckCircle className="h-4 w-4" />
                        <Label htmlFor="exam-mode" className="text-sm">
                          Exam Mode
                        </Label>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-sm text-orange-600">
                        <CircleX className="h-4 w-4" />
                        <Label htmlFor="exam-mode" className="text-sm">
                          Practice Mode
                        </Label>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
