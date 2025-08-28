"use client";

import { Loader2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/core/common/badge";
import { Button } from "@/components/core/common/button";
import { Input } from "@/components/core/common/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/core/common/select";
import { useGetAllContestsQuery } from "@/store/queries/contest";
import Pagination from "../ContestListForInstructorModule/pagination-list";
import { ContestCard } from "./card";

interface Contest {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  status: string;
  registrationDeadline: string;
  teamSize: number;
  participantType: "Individual" | "Team";
  author: {
    name: string;
    id: string;
  };
  totalProblems: number;
}

function ContestModule() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Reset về page 1 khi filter/sort/search thay đổi
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterType, sortOrder]);

  const [contestStatus, setContestStatus] = useState("ComingSoon");

  const queryArgs = useMemo(
    () => ({
      pageSize,
      pageIndex: currentPage,
      searchTerm,
      sortField: "StartTime",
      asc: false,
      contestStatus,
    }),
    [pageSize, currentPage, searchTerm, contestStatus],
  );

  const { data, isLoading, error } = useGetAllContestsQuery(queryArgs);

  const contests: Contest[] = data?.result?.items ?? [];
  const totalItems = data?.result?.total ?? 0;
  const totalPages = Math.ceil(totalItems / pageSize);

  const clearFilters = () => {
    setSearchTerm("");
    setFilterType("all");
  };

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === "asc" ? "desc" : "asc");
  };

  return (
    <div className="mx-8 w-full max-w-7xl flex-1 flex-col space-y-4 p-8 md:flex">
      <div className="flex items-center justify-between space-y-4">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight">Contests</h2>
          <p className="text-muted-foreground">
            Check out the upcoming contests.
          </p>
        </div>
        <Badge className="text-sm" variant="secondary">
          {totalItems} contest{totalItems !== 1 ? "s" : ""}
        </Badge>
      </div>

      <div className="flex flex-col items-end gap-4 md:flex-row">
        <div className="flex-1">
          <label className="sr-only" htmlFor="search-contests">
            Search contests
          </label>
          <Input
            className="max-w-sm"
            id="search-contests"
            placeholder="Search contests..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div>
          <label className="sr-only" htmlFor="filter-type">
            Filter by type
          </label>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-[180px]" id="filter-type">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="Individual">Individual</SelectItem>
              <SelectItem value="Team">Team</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Select value={contestStatus} onValueChange={setContestStatus}>
          <SelectTrigger className="w-[180px]" id="contest-status">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ComingSoon">Coming Soon</SelectItem>
            <SelectItem value="InProgress">In Progress</SelectItem>
            <SelectItem value="Closed">Closed</SelectItem>
          </SelectContent>
        </Select>

        {(searchTerm || filterType !== "all") && (
          <Button className="h-10" variant="ghost" onClick={clearFilters}>
            <X className="mr-2 h-4 w-4" /> Clear filters
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : error ? (
        <div className="text-red-500">Failed to load contests.</div>
      ) : contests.length > 0 ? (
        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
          {contests.map((contest: Contest, index: number) => (
            <ContestCard key={index} contest={contest} />
          ))}
        </div>
      ) : (
        <div className="py-12 text-center">
          <p className="text-xl font-semibold">No contests found</p>
          <p className="mt-2 text-muted-foreground">
            Try adjusting your search or filter criteria
          </p>
        </div>
      )}

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(page) => setCurrentPage(page)}
        />
      )}
    </div>
  );
}

export default ContestModule;
