"use client";
import { Badge } from "@/components/core/common/badge";
import { Button } from "@/components/core/common/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/core/common/dropdown-menu";
import { Input } from "@/components/core/common/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/core/common/table";
import {
  useDeleteContestByIdMutation,
  useGetAllContestsQuery,
} from "@/store/queries/contest";
import formatDateTime from "@/utils/dateTime";
import {
  ArrowUpDown,
  Filter,
  MoreVertical,
  SortAscIcon,
  SortDescIcon,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import Pagination from "./pagination-list";

interface Author {
  name: string;
  id: string;
}

interface Contest {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  status: string;
  contestAuthorId: string;
  teamSize: number;
  registrationDeadline: string;
  participantType: string;
  landingPageFileName: string;
  author: Author;
  authorName: string;
}

export default function ListContest() {
  const [includeClosed, setIncludeClosed] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 20;

  const { data, error, isLoading } = useGetAllContestsQuery({
    pageSize,
    pageIndex: currentPage - 1,
    includeClosed,
  });
  const [contests, setContests] = useState<Contest[]>([]);
  const [filteredContests, setFilteredContests] = useState<Contest[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc" | null>(null);
  const instructorId = useSelector((state: any) => state.user?.userId ?? null);
  const [activeFilters, setActiveFilters] = useState<
    { type: string; value: string }[]
  >([{ type: "Status", value: "Hide Closed" }]);

  useEffect(() => {
    if (data?.result?.items) {
      const formattedData = data.result.items.map((contest: Contest) => ({
        ...contest,
        authorName: contest.author?.name || "Unknown",
      }));
      setContests(formattedData);
    }
  }, [data]);

  useEffect(() => {
    if (!searchTerm) {
      setFilteredContests(contests);
      setActiveFilters(
        includeClosed ? [] : [{ type: "Status", value: "Hide Closed" }],
      );
    } else {
      const filtered = contests.filter((contest) =>
        contest.name.toLowerCase().includes(searchTerm.toLowerCase()),
      );
      setFilteredContests(filtered);

      setActiveFilters((prevFilters) => {
        const newFilters = prevFilters.filter((f) => f.type !== "Name");
        return [...newFilters, { type: "Name", value: searchTerm }];
      });
    }
  }, [searchTerm, contests, includeClosed]);

  useEffect(() => {
    if (data?.result?.items) {
      const formattedData = data.result.items.map((contest: Contest) => ({
        ...contest,
        authorName: contest.author?.name || "Unknown",
      }));
      setContests(formattedData);
    }
  }, [data]);

  const handleSort = (column: keyof Contest, order: "asc" | "desc" | null) => {
    if (order === null) {
      setSortColumn(null);
      setSortOrder(null);
      setFilteredContests(contests);
      setActiveFilters((prevFilters) =>
        prevFilters.filter((f) => !f.type.startsWith("Sort:")),
      );
      return;
    }

    if (sortColumn === column && sortOrder === order) {
      setSortColumn(null);
      setSortOrder(null);
      setFilteredContests(contests);
      setActiveFilters((prevFilters) =>
        prevFilters.filter((f) => !f.type.startsWith("Sort:")),
      );
    } else {
      setSortColumn(column);
      setSortOrder(order);

      const sortedData = [...contests].sort((a, b) => {
        if (a[column] < b[column]) return order === "asc" ? -1 : 1;
        if (a[column] > b[column]) return order === "asc" ? 1 : -1;
        return 0;
      });
      setFilteredContests(sortedData);

      setActiveFilters((prevFilters) => {
        const newFilters = prevFilters.filter(
          (f) => !f.type.startsWith("Sort:"),
        );
        return [
          ...newFilters,
          {
            type: `Sort: ${column}`,
            value: order === "asc" ? "Ascending" : "Descending",
          },
        ];
      });
    }
  };

  const handleResetSearch = () => {
    setSearchTerm("");
    setActiveFilters([]);
  };

  const handleRemoveFilter = (filterToRemove: {
    type: string;
    value: string;
  }) => {
    setActiveFilters((prevFilters) =>
      prevFilters.filter(
        (filter) =>
          !(
            filter.type === filterToRemove.type &&
            filter.value === filterToRemove.value
          ),
      ),
    );
    if (filterToRemove.type === "Status") {
      setIncludeClosed(true);
    }
  };

  const handleClearAll = () => {
    setActiveFilters([]);
    setSearchTerm("");
    setIncludeClosed(true);
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const renderSortMenu = (column: keyof Contest) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="ml-2 p-4">
          <ArrowUpDown className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <div className="flex items-center justify-between p-2">
          <span className="text-sm font-medium">Sort</span>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={`h-8 w-8 p-0 ${sortOrder === "asc" ? "bg-accent" : ""}`}
              onClick={() => handleSort(column, "asc")}
            >
              <SortAscIcon className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={`h-8 w-8 p-0 ${sortOrder === "desc" ? "bg-accent" : ""}`}
              onClick={() => handleSort(column, "desc")}
            >
              <SortDescIcon className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={(e) => {
                e.stopPropagation();
                handleSort(column, null);
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const getParticipantTypeClassName = (type: string) => {
    return type === "Individual"
      ? "border-green-500 bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300"
      : "border-yellow-500 bg-yellow-50 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300";
  };

  const [deleteContest, { isLoading: isDeleting }] =
    useDeleteContestByIdMutation();

  const handleDeleteContest = (contestId: string, contestName: string) => {
    toast.custom((t) => (
      <div className="flex flex-col rounded-lg border bg-white px-4 py-3 shadow-lg dark:bg-neutral-900">
        <p className="text-sm font-semibold">Confirm Deletion</p>
        <p className="mb-2 text-sm text-gray-600 dark:text-gray-300">
          Are you sure you want to delete <strong>{contestName}</strong>?
        </p>
        <div className="flex justify-end gap-2">
          <button
            className="rounded px-3 py-1 text-sm text-gray-600 hover:text-black dark:text-gray-300"
            onClick={() => toast.dismiss(t)}
          >
            Cancel
          </button>
          <button
            className="rounded bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700"
            onClick={async () => {
              try {
                await deleteContest(contestId).unwrap();
                setContests((prev) => prev.filter((c) => c.id !== contestId));
                setFilteredContests((prev) =>
                  prev.filter((c) => c.id !== contestId),
                );
                toast.success("Contest deleted successfully.");
              } catch (err) {
                console.error(err);
                toast.error("Failed to delete the contest. Please try again.");
              } finally {
                toast.dismiss(t);
              }
            }}
          >
            Delete
          </button>
        </div>
      </div>
    ));
  };

  return (
    <div className="">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between">
          <h1 className="mb-6 text-2xl font-bold">Contest List</h1>
          <Link href={"/administration/contests/create"}>
            <Button>Create Contest</Button>
          </Link>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 py-4 md:flex-row">
          <div className="flex items-center space-x-2">
            <Input
              className="w-80 rounded-md py-2 pl-3 pr-10"
              placeholder="Search contests by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            {searchTerm && (
              <Button
                variant="ghost"
                className="hover:/80 px-3 text-white"
                onClick={handleResetSearch}
              >
                Reset
                <X className="ml-2 h-5 w-5 cursor-pointer text-gray-400" />
              </Button>
            )}
          </div>
        </div>
        {activeFilters.length > 0 && (
          <div className="mb-4 flex items-center gap-2">
            <span className="">Active Filters:</span>
            <div className="flex flex-wrap gap-2">
              {activeFilters.map((filter, index) => (
                <Badge
                  key={index}
                  className="flex cursor-pointer items-center gap-1 rounded bg-amber-900/50 px-3 py-1 hover:bg-amber-900"
                >
                  {filter.type}: {filter.value}
                  <X
                    className="ml-1 h-3 w-3 cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveFilter(filter);
                    }}
                  />
                </Badge>
              ))}
            </div>
            <Button
              variant="outline"
              className="hover: ml-auto border-gray-700"
              onClick={handleClearAll}
            >
              Clear All
            </Button>
          </div>
        )}
        <div className="mt-4 overflow-x-auto rounded-md border">
          <Table className="w-full">
            <TableHeader>
              <TableRow>
                <TableHead>Contest Name</TableHead>
                <TableHead>Author Name</TableHead>
                <TableHead>Participant Type</TableHead>
                <TableHead>Start Time {renderSortMenu("startTime")}</TableHead>
                <TableHead>
                  <div className="flex items-center gap-2">
                    Status
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="ml-2 p-4">
                          <Filter className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        <DropdownMenuItem
                          onClick={() => {
                            setIncludeClosed(true);
                            setActiveFilters([]);
                          }}
                        >
                          Show All
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            setIncludeClosed(false);
                            setActiveFilters([
                              { type: "Status", value: "Hide Closed" },
                            ]);
                          }}
                        >
                          Hide Closed
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableHead>
                <TableHead>Team Size {renderSortMenu("teamSize")}</TableHead>
                <TableHead>
                  Registration Deadline {renderSortMenu("registrationDeadline")}
                </TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredContests.map((contest) => (
                <TableRow key={contest.id}>
                  <TableCell>{contest.name}</TableCell>
                  <TableCell>{contest.authorName}</TableCell>
                  <TableCell>
                    <Badge
                      className={`border px-4 py-2 ${getParticipantTypeClassName(contest.participantType)}`}
                    >
                      {contest.participantType}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatDateTime(contest.startTime)}</TableCell>
                  <TableCell>{contest.status}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="font-medium">
                      {contest.teamSize} member
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {formatDateTime(contest.registrationDeadline)}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/contest/${contest.id}`}>
                            View Details
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          asChild
                          disabled={
                            contest.contestAuthorId !== instructorId ||
                            contest.status !== "ComingSoon"
                          }
                        >
                          <Link
                            href={`/administration/contests/${contest.id}/landingpage-contest`}
                          >
                            Edit
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          disabled={
                            contest.contestAuthorId !== instructorId ||
                            contest.status !== "ComingSoon"
                          }
                          className="text-orange-600"
                          onClick={() =>
                            handleDeleteContest(contest.id, contest.name)
                          }
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="mt-4 flex items-center justify-end text-sm">
          <div className="flex items-center gap-2">
            <Pagination
              currentPage={currentPage}
              totalPages={Math.ceil((data?.result?.totalItems || 1) / pageSize)}
              onPageChange={handlePageChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
