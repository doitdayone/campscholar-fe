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
import { useImportTopicsMutation } from "@/store/queries/classroomTopic";
import { useGetTopicAssignableQuery } from "@/store/queries/topic";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import Pagination from "../ContestListForInstructorModule/pagination-list";

interface TopicTableProps {
  classId: string;
  onImportSuccess: () => void;
}

export default function TopicTable({
  classId,
  onImportSuccess,
}: TopicTableProps) {
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;
  const [importTopics, { isLoading: isImporting }] = useImportTopicsMutation();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data, isLoading, error } = useGetTopicAssignableQuery({
    classId: classId,
    pageIndex: currentPage,
    pageSize: pageSize,
    filterName: debouncedSearch,
  });

  const topics = Array.isArray(data?.result?.items) ? data?.result?.items : [];
  const totalPages = Math.ceil((data?.result?.total || 0) / pageSize);

  const handleSelectTopic = (id: string) => {
    setSelectedTopics((prev) =>
      prev.includes(id)
        ? prev.filter((topicId) => topicId !== id)
        : [...prev, id],
    );
  };

  const handleImportTopics = async () => {
    if (selectedTopics.length === 0) {
      toast.warning("Please select at least one topic!");
      return;
    }

    try {
      await importTopics({
        classId,
        topicIds: selectedTopics.map((id) => ({ id })),
      }).unwrap();

      toast.success("Topics imported successfully!");
      setSelectedTopics([]); // ✅ Clear selection after successful import

      if (onImportSuccess) {
        // ✅ Ensure the function exists before calling
        onImportSuccess();
      }
    } catch (error) {
      console.error("Error importing topics:", error);
      toast.error("Failed to import topics. Please try again.");
    }
  };

  return (
    <div className="space-y-6 p-6">
      <h2 className="text-2xl font-bold">Topic List</h2>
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
                  checked={selectedTopics.length === topics?.length}
                  onCheckedChange={() => {
                    if (selectedTopics.length === topics?.length) {
                      setSelectedTopics([]);
                    } else {
                      setSelectedTopics(topics ? topics.map((t) => t.id) : []);
                    }
                  }}
                />
              </TableHead>
              <TableHead>Topic Name</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>Number of Problems</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading
              ? [...Array(5)].map((_, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Skeleton className="h-4 w-6" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-32" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-12" />
                    </TableCell>
                  </TableRow>
                ))
              : (topics ?? []).map((topic) => (
                  <TableRow key={topic.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedTopics.includes(topic.id)}
                        onCheckedChange={() => handleSelectTopic(topic.id)}
                      />
                    </TableCell>
                    <TableCell>{topic.name}</TableCell>
                    <TableCell>{topic.authorName}</TableCell>
                    <TableCell>
                      <Badge>{topic.numberOfProblems}</Badge>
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
      <div className="flex justify-end">
        <Button onClick={handleImportTopics} disabled={isImporting}>
          {isImporting ? "Đang import..." : "Import Topics"}
        </Button>
      </div>
    </div>
  );
}
