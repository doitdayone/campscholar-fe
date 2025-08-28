"use client";

import { Avatar, AvatarFallback } from "@/components/core/common/avatar";
import { useState } from "react";
import { Card } from "@/components/core/common/card";
import TimeRangeSelect from "./TimeRangeSelect";
import { format } from "date-fns";
import {
  TopInstructorResponse,
  useGetTopInstructorsQuery,
} from "@/store/queries/admin";

export default function TopInstructors() {
  const [timeRange, setTimeRange] = useState<{ from: Date; to: Date }>(() => {
    const today = new Date();
    return { from: today, to: today };
  });

  const from = format(timeRange.from, "yyyy-MM-dd");
  const to = format(timeRange.to ?? timeRange.from, "yyyy-MM-dd");

  const { data, isLoading } = useGetTopInstructorsQuery({ from, to });
  const instructorsData: TopInstructorResponse[] = data ?? [];

  return (
    <Card className="rounded-lg bg-white p-6 shadow-md dark:bg-gray-800">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Top Instructors</h2>
        <TimeRangeSelect onChange={(range) => setTimeRange(range)} />
      </div>
      <p className="mb-6 text-sm text-muted-foreground">
        Showing data from {format(timeRange.from, "dd/MM/yyyy")} to{" "}
        {format(timeRange.to ?? timeRange.from, "dd/MM/yyyy")}
      </p>

      {isLoading ? (
        <p>Loading...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Instructor
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Problems
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Contests
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Classes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {instructorsData.map((instructor) => (
                <tr key={instructor.id}>
                  <td className="whitespace-nowrap px-4 py-4">
                    <div className="flex items-center">
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700">
                        <Avatar>
                          <AvatarFallback
                            name={instructor.name.split(/[-–]/)[0].trim()}
                          >
                            {instructor.name.split(/[-–]/)[0].trim().charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium">
                          {instructor.name}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm">
                    {instructor.problemsCreated}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm">
                    {instructor.contestsOrganized}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm">
                    {instructor.classesManaged}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
