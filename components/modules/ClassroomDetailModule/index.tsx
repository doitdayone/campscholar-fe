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
  DialogFooter,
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
import { Skeleton } from "@/components/core/common/skeleton";
import { useCreateOrUpdateClassroomMutation } from "@/store/queries/classroom";
import { useRemoveTopicFromClassMutation } from "@/store/queries/classroomTopic";
import {
  useGetClassroomWithStudentsPerformanceByIdQuery,
  useGetClassroomWithTopicsByIdQuery,
} from "@/store/queries/instructor-classroom";
import { BookOpen, Edit2, MoreVertical, Plus, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PerformanceChart } from "./performance-chart";
import ProblemContestForm from "./table-topic-asign";

interface Topic {
  id: string;
  name: string;
  numberOfProblems: number;
  problems: any[];
  isExamMode: boolean;
  authorId: string;
  createdBy: string;
  updatedBy: string;
  createdDate: string;
  updatedDate: string;
}

interface Classroom {
  id: string;
  name: string;
  createdBy: string;
  createdDate: string;
  updatedDate: string;
  topics?: Topic[];
  totalSolvedProblems?: number;
  totalAttemptedProblems?: number;
  totalNotAttemptedProblems?: number;
}

export default function ManageTopics({
  classroomId,
  onUpdateSuccess,
}: {
  classroomId: string;
  onUpdateSuccess: () => void;
}) {
  const {
    data: topicsData,
    isLoading: topicsLoading,
    refetch,
  } = useGetClassroomWithTopicsByIdQuery(classroomId);

  const { data: performanceData } =
    useGetClassroomWithStudentsPerformanceByIdQuery(classroomId);

  const classroom: Classroom = {
    ...topicsData?.result,
    ...performanceData?.result,
  };

  const [className, setClassName] = useState(classroom.name || "");
  useEffect(() => {
    if (classroom?.name) {
      setClassName(classroom.name);
    }
  }, [classroom.name]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDialogAddOpen, setIsDialogAddOpen] = useState(false);
  const [removeTopic] = useRemoveTopicFromClassMutation();
  const router = useRouter();

  const [updateClassroom, { isLoading, error }] =
    useCreateOrUpdateClassroomMutation();

  const [editClassName, setEditClassName] = useState("");
  const [editInstructorCode, setEditInstructorCode] = useState("");
  const [editSemester, setEditSemester] = useState("");

  const handleOpenEditDialog = () => {
    const [name, instructorCode, semester] = classroom.name.split("_");
    setEditClassName(name || "");
    setEditInstructorCode(instructorCode || "");
    setEditSemester(semester || "");
    setIsDialogOpen(true);
  };

  const handleSaveName = async () => {
    const newName = `${editClassName}_${editInstructorCode}_${editSemester}`;
    try {
      await updateClassroom({
        id: classroom.id,
        name: newName,
      }).unwrap();
      setClassName(newName);
      setIsDialogOpen(false);
      onUpdateSuccess?.();
      refetch();
      toast.success("Class name updated!");
    } catch (err) {
      console.error("Failed to update classroom name:", err);
      toast.error("Error updating class name. Please try again!");
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader className="flex items-center justify-between">
              <div className="flex flex-grow items-center gap-56">
                <div>
                  <CardTitle>Course Topics</CardTitle>
                  <CardDescription>
                    Click on a topic to view details
                  </CardDescription>
                </div>
                <Dialog
                  open={isDialogAddOpen}
                  onOpenChange={setIsDialogAddOpen}
                >
                  <DialogTrigger asChild>
                    <Button className="flex items-center gap-2">
                      <Plus className="h-4 w-4" />
                      Add New Topic
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl">
                    <DialogHeader>
                      <DialogTitle>Select Topic for Classroom</DialogTitle>
                    </DialogHeader>
                    <ProblemContestForm
                      classId={classroomId}
                      onImportSuccess={() => {
                        setIsDialogAddOpen(false); // ✅ Close the dialog
                        refetch(); // ✅ Force API to reload topic list
                      }}
                    />
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topicsLoading
                  ? Array.from({ length: 5 }).map((_, index) => (
                      <Skeleton key={index} className="h-16 w-full" />
                    ))
                  : [...(classroom.topics ?? [])]
                      ?.sort((a, b) => {
                        if (a.isExamMode !== b.isExamMode) {
                          return a.isExamMode ? -1 : 1;
                        }
                        return a.name.localeCompare(b.name);
                      })
                      ?.map((topic) => (
                        <Card key={topic.id} className="border border-muted">
                          <CardHeader className="p-4 pb-2">
                            <div className="flex items-center justify-between">
                              <Link
                                href={`/administration/topics/${topic.id}`}
                                className="font-medium text-primary hover:underline"
                              >
                                {topic.name}
                              </Link>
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
                                          `/administration/topics/${topic.id}`,
                                        )
                                      }
                                    >
                                      View
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onSelect={async () => {
                                        try {
                                          await removeTopic({
                                            classId: classroomId,
                                            topicId: topic.id,
                                          }).unwrap();
                                          refetch();
                                        } catch (err) {
                                          toast(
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
                          <CardContent className="p-4 pt-2">
                            <div className="mb-2 flex items-center justify-start gap-2 text-sm">
                              <p className="text-muted-foreground">
                                {topic.numberOfProblems} Problems
                              </p>
                              {topic.isExamMode ? (
                                <Badge variant="success">Exam Mode</Badge>
                              ) : (
                                <Badge variant="secondary">Practice Mode</Badge>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{className}</CardTitle>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={handleOpenEditDialog}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                  </DialogTrigger>

                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Edit Classroom Details</DialogTitle>
                    </DialogHeader>

                    {/* Flex container giống layout tạo mới */}
                    <div className="flex items-center gap-4">
                      <Input
                        placeholder="Enter classroom name"
                        value={editClassName}
                        onChange={(e) => setEditClassName(e.target.value)}
                        className="flex-1" // chiếm hết không gian còn lại
                      />
                      <Input
                        placeholder="Instructor Code"
                        value={editInstructorCode}
                        onChange={(e) => setEditInstructorCode(e.target.value)}
                        className="w-32"
                      />
                      <Input
                        placeholder="Semester (e.g. SP24)"
                        value={editSemester}
                        onChange={(e) => setEditSemester(e.target.value)}
                        className="w-32"
                      />
                    </div>

                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => setIsDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button onClick={handleSaveName} disabled={isLoading}>
                        {isLoading ? "Saving..." : "Save Changes"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
              <CardDescription>Student Progress Overview</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                <span>Total Solved: {classroom.totalSolvedProblems ?? 0}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <BookOpen className="h-4 w-4" />
                <span>
                  Total Attempted: {classroom.totalAttemptedProblems ?? 0}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <BookOpen className="h-4 w-4" />
                <span>
                  Total Not Attempted:{" "}
                  {classroom.totalNotAttemptedProblems ?? 0}
                </span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Progress chart</CardTitle>
              <CardDescription>Overall student progress</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <PerformanceChart
                  data={{
                    totalSolvedProblems: classroom.totalSolvedProblems ?? 0,
                    totalAttemptedProblems:
                      classroom.totalAttemptedProblems ?? 0,
                    totalNotAttemptedProblems:
                      classroom.totalNotAttemptedProblems ?? 0,
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
