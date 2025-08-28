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
import { useImportProblemsMutation } from "@/store/queries/contest";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import Pagination from "../ContestListForInstructorModule/pagination-list";

export default function ProblemContestForm({
  onImportSuccess,
}: {
  onImportSuccess?: () => void;
}) {
  const params = useParams();
  const contestId = Array.isArray(params.id) ? params.id[0] : params.id;
  const [selectedProblems, setSelectedProblems] = useState<
    { id: string; point: number }[]
  >([]);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [importProblems, { isLoading: isImporting, isSuccess, isError }] =
    useImportProblemsMutation();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data, isLoading, error } = useGetProblemAssignableTopicQuery({
    topicId: contestId,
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
        : [...prev, { id, point: 0 }];
    });
  };

  const handlePointChange = (id: string, value: number) => {
    setSelectedProblems((prev) =>
      prev.map((p) => (p.id === id ? { ...p, point: value } : p)),
    );
  };

  const handleImportProblems = async () => {
    if (selectedProblems.length === 0) {
      toast.error("You must select at least one problem before importing.");
      return;
    }

    const isInvalid = selectedProblems.some(
      (p) =>
        p.point < 10 || p.point > 100 || p.point % 10 !== 0 || isNaN(p.point),
    );

    if (isInvalid) {
      toast.error(
        "Each selected problem must have a point between 10–100 and be a multiple of 10.",
      );
      return;
    }

    try {
      await importProblems({ contestId, problems: selectedProblems });
      toast.success("Import thành công!");
      setSelectedProblems([]);
      if (onImportSuccess) onImportSuccess();
    } catch (error) {
      toast.error("Import thất bại. Vui lòng thử lại.");
    }
  };

  if (error) return <p>Error loading problems!</p>;

  return (
    <div className="space-y-6 p-6">
      <h2 className="text-2xl font-bold">Manage Problems</h2>
      <div className="flex items-center space-x-4">
        <Input
          className="w-80 rounded-md py-2 pl-3 pr-10"
          placeholder="Search problems..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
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
              : problems?.map((problem) => {
                  const selected = selectedProblems.find(
                    (p) => p.id === problem?.id,
                  );
                  const point = selected?.point;
                  return (
                    <TableRow key={problem?.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedProblems.some(
                            (p) => p.id === problem?.id,
                          )}
                          onCheckedChange={() =>
                            handleSelectProblem(problem?.id)
                          }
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
                        {selected ? (
                          <Input
                            type="number"
                            className={`w-20 ${
                              typeof point === "number" &&
                              (point < 10 || point > 100 || point % 10 !== 0)
                                ? "border-red-500 ring-1 ring-red-400"
                                : ""
                            }`}
                            min={10}
                            max={100}
                            step={10}
                            value={point ?? ""}
                            onChange={(e) =>
                              handlePointChange(
                                problem.id,
                                Number(e.target.value),
                              )
                            }
                          />
                        ) : (
                          "--"
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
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
            selectedProblems.length === 0 ||
            selectedProblems.some((p) => p.point <= 0 || isNaN(p.point)) ||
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
