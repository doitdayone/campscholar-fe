"use client";
import { Badge } from "@/components/core/common/badge";
import { Button } from "@/components/core/common/button";
import { Checkbox } from "@/components/core/common/checkbox";
import { Input } from "@/components/core/common/input";
import { Skeleton } from "@/components/core/common/skeleton";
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
import { useGetProblemAssignableTopicQuery } from "@/store/queries/problem";
import { useImportProblemsMutation } from "@/store/queries/topic";
import { TopicMode } from "@/types";
import { Label } from "@radix-ui/react-label";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import Pagination from "../ContestListForInstructorModule/pagination-list";

export default function ImportProblemsToTopicForm({
  onImportSuccess,
  topicMode = TopicMode.PracticeMode,
}: {
  onImportSuccess?: () => void;
  topicMode?: TopicMode;
}) {
  const params = useParams();
  const topicId = Array.isArray(params.id) ? params.id[0] : params.id;
  const [selectedProblems, setSelectedProblems] = useState<
    { id: string; point: number }[]
  >([]);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [totalPoint, setTotalPoint] = useState<number>(0);

  const [importProblems, { isLoading: isImporting, isSuccess, isError }] =
    useImportProblemsMutation();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data, isLoading, error } = useGetProblemAssignableTopicQuery({
    topicId: topicId,
    pageIndex: currentPage,
    pageSize: pageSize,
    filterName: debouncedSearch,
  });

  const problems = Array.isArray(data?.result?.items)
    ? data?.result?.items
    : [];
  const totalPages = Math.ceil((data?.result?.total || 0) / pageSize);

  const handleSelectProblem = (id: string) => {
    setSelectedProblems((prev) => {
      const isSelected = prev.some((p) => p.id === id);
      return isSelected
        ? prev.filter((p) => p.id !== id)
        : [...prev, { id, point: topicMode === TopicMode.ExamMode ? 0 : 10 }];
    });
  };

  const handlePointChange = (id: string, value: number) => {
    setSelectedProblems((prev) =>
      prev.map((p) => (p.id === id ? { ...p, point: value } : p)),
    );
  };

  useEffect(() => {
    setTotalPoint(selectedProblems.reduce((acc, p) => acc + p.point, 0));
  }, [selectedProblems]);

  const handleImportProblems = async () => {
    if (selectedProblems.length === 0) {
      toast.error("You must select at least one problem before importing.");
      return;
    }

    try {
      await importProblems({ topicId, problems: selectedProblems });
      toast.success("Problems imported successfully!");
      setSelectedProblems([]);
      if (onImportSuccess) {
        onImportSuccess();
      }
    } catch (error) {
      toast.error("Failed to import problems. Please try again.");
    }
  };

  if (error) return <p>Error loading problems!</p>;

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between space-x-4">
        <Input
          className="w-80 rounded-md py-2 pl-3 pr-10"
          placeholder="Search problems..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        {totalPoint !== 0 && (
          <div className="flex flex-col items-center justify-between space-x-2">
            <div className="flex items-center justify-between space-x-2 text-sm">
              {totalPoint !== 100 ? (
                <Badge variant="destructive" className="ml-2">
                  In Exam Mode, total points must be 100
                </Badge>
              ) : (
                <></>
              )}

              <Label>Total points:</Label>
              <p>{totalPoint}</p>
            </div>
          </div>
        )}
      </div>
      <div className="overflow-x-auto rounded-md border">
        <Table className="w-full">
          <TableHeader>
            <TableRow>
              <TableHead>
                <Checkbox
                  checked={selectedProblems.length === problems?.length}
                  onCheckedChange={() => {
                    if (selectedProblems.length === problems?.length) {
                      setSelectedProblems([]);
                    } else {
                      setSelectedProblems(
                        problems
                          ? problems.map((p) => ({ id: p.id, point: 0 }))
                          : [],
                      );
                    }
                  }}
                />
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Difficulty</TableHead>
              <TableHead>Categories</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Point</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading
              ? Array.from({ length: pageSize }).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Skeleton className="h-5 w-5" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-6 w-32" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-6 w-24" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-6 w-40" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-6 w-20" />
                    </TableCell>
                  </TableRow>
                ))
              : problems?.map((problem) => (
                  <TableRow key={problem?.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedProblems.some(
                          (p) => p.id === problem?.id,
                        )}
                        onCheckedChange={() => handleSelectProblem(problem?.id)}
                      />
                    </TableCell>
                    <TableCell>{problem?.name}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          problem?.difficultyLevel === "Hard"
                            ? "border-red-500 bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
                            : problem?.difficultyLevel === "Medium"
                              ? "border-yellow-500 bg-yellow-50 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300"
                              : "border-green-500 bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300"
                        }
                      >
                        {problem?.difficultyLevel}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="max-w-[200px] truncate">
                              {problem?.categories
                                .map((cat) => cat.name)
                                .join(", ")}
                            </div>
                          </TooltipTrigger>
                          <TooltipContent className="max-w-[300px]">
                            <div className="flex flex-wrap gap-1">
                              {problem?.categories.map((cat) => (
                                <Badge
                                  key={cat.id}
                                  className="px-1.5 py-0.5 text-xs"
                                  variant="secondary"
                                >
                                  {cat.name}
                                </Badge>
                              ))}
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </TableCell>
                    <TableCell>
                      <Badge className="font-medium" variant="secondary">
                        {problem?.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {topicMode === TopicMode.ExamMode
                        ? selectedProblems.some((p) => p.id === problem?.id)
                          ? (() => {
                              const selected = selectedProblems.find(
                                (p) => p.id === problem?.id,
                              );
                              const point = selected?.point;

                              return (
                                <Input
                                  type="number"
                                  className={`w-20 ${
                                    typeof point === "number" &&
                                    (point < 5 || point > 100)
                                      ? "border-red-500 ring-1 ring-red-400"
                                      : ""
                                  }`}
                                  min={5}
                                  max={100}
                                  step={5}
                                  value={point ?? 0}
                                  onChange={(e) => {
                                    const value = Number(e.target.value);
                                    handlePointChange(problem.id, value);
                                  }}
                                />
                              );
                            })()
                          : "--"
                        : selectedProblems.some((p) => p.id === problem?.id)
                          ? (() => {
                              return (
                                <Label className="text-sm font-medium">
                                  10
                                </Label>
                              );
                            })()
                          : "--"}
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </div>
      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}
      <div className="mt-4 flex justify-end">
        <Button
          disabled={
            (topicMode === TopicMode.ExamMode &&
              (totalPoint !== 100 ||
                selectedProblems.some(
                  (p) =>
                    typeof p.point !== "number" ||
                    isNaN(p.point) ||
                    p.point === 0,
                ))) ||
            isImporting
          }
          onClick={handleImportProblems}
        >
          {isImporting ? "Importing..." : "Import Problems"}
        </Button>
      </div>
    </div>
  );
}
