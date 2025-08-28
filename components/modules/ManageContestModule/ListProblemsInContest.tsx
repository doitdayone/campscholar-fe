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
import { Separator } from "@/components/core/common/separator";
import { useRemoveProblemFromContestMutation } from "@/store/queries/contest";
import { MoreVertical, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import ProblemContestForm from "./ProblemUnassignContest";
export interface Problem {
  id: string;
  name: string;
  createdBy: string;
  point: number;
}

interface ListProblemsInContestProps {
  problems: Problem[];
  contestId: string;
  contestStatus: string;
  refetchProblems: () => void;
}

export default function ListProblemsInContestPage({
  problems,
  contestId,
  contestStatus,
  refetchProblems,
}: ListProblemsInContestProps) {
  const instructorId = useSelector((state: any) => state.user.userId);
  const [isDialogAddOpen, setIsDialogAddOpen] = useState(false);
  const [removeProblem] = useRemoveProblemFromContestMutation();
  const router = useRouter();
  return (
    <div className="w-full flex-1 space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-3xl font-bold">Problems in Contest</h3>
        </div>
      </div>
      <Separator />
      <div className="w-full">
        <div className="bg-background">
          <div className="grid grid-cols-1 gap-6">
            <div className="lg:col-span-3">
              <Card className="h-full w-full">
                <CardHeader className="flex flex-row items-center justify-between space-x-4 space-y-0">
                  <div className="flex flex-col">
                    <CardTitle className="text-lg font-semibold">
                      Problem
                    </CardTitle>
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
                        disabled={contestStatus !== "ComingSoon"}
                        className="flex items-center gap-2"
                      >
                        <Plus className="h-4 w-4" />
                        Add New Problems
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-h-[85dvh] max-w-4xl overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Select Problems for Contest</DialogTitle>
                      </DialogHeader>
                      <ProblemContestForm
                        onImportSuccess={() => {
                          setIsDialogAddOpen(false);
                          refetchProblems();
                        }}
                      />
                    </DialogContent>
                  </Dialog>
                </CardHeader>

                <CardContent>
                  <div className="space-y-4">
                    {problems.length > 0 ? (
                      problems.map((problem: Problem) => (
                        <Card key={problem.id} className="border border-muted">
                          <CardHeader className="p-4 pb-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center justify-start gap-[10px]">
                                <Link
                                  href={`/problems/${problem.id}`}
                                  className="font-medium text-primary hover:underline"
                                >
                                  {problem.name}
                                </Link>
                                {problem.createdBy === instructorId && (
                                  <Badge variant="warning">Owner</Badge>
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
                                    {problem.createdBy === instructorId && (
                                      <DropdownMenuItem
                                        onSelect={async () => {
                                          try {
                                            await removeProblem({
                                              contestId,
                                              problemId: problem.id,
                                            }).unwrap();
                                            refetchProblems();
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
                                    )}
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>
                            </div>
                          </CardHeader>
                        </Card>
                      ))
                    ) : (
                      <p className="text-gray-500">No problems available.</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
