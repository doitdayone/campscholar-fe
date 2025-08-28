"use client";

import { format } from "date-fns";
import { useState } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card } from "@/components/core/common/card";
import WeekSelect from "./WeekSelect";
import { adminAPI } from "@/store/queries/admin";

export default function UserActivity() {
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>(() => {
    const now = new Date();
    const day = now.getDay();
    const diffToMonday = (day + 6) % 7;
    const monday = new Date(now);
    monday.setDate(now.getDate() - diffToMonday);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    return { from: monday, to: sunday };
  });

  const { data, isLoading } = adminAPI.useGetUserActivityQuery({
    from: format(dateRange.from, "yyyy-MM-dd"),
    to: format(dateRange.to, "yyyy-MM-dd"),
  });

  const dailyActiveUsersData =
    data?.result?.dailyActiveUsers.map((d: any) => ({
      day: format(new Date(d.date), "EEE"),
      users: d.count,
    })) ?? [];

  const submissionsPerDayData =
    data?.result?.submissions.map((d: any) => ({
      day: format(new Date(d.date), "EEE"),
      submissions: d.count,
    })) ?? [];

  const handleWeekChange = (
    year: number,
    week: number,
    range: { from: Date; to: Date },
  ) => {
    setDateRange(range);
  };

  return (
    <Card className="rounded-lg bg-white p-6 shadow-md dark:bg-gray-800">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold">User Activity</h2>
        <WeekSelect onChange={handleWeekChange} />
      </div>

      <div className="mb-6 text-sm text-muted-foreground">
        Showing data from {format(dateRange.from, "d/M/yyyy")} to{" "}
        {format(dateRange.to, "d/M/yyyy")}
      </div>

      <div className="space-y-8">
        <div>
          <h3 className="mb-4 text-sm font-medium text-gray-500 dark:text-gray-400">
            Daily Active Users
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyActiveUsersData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="users"
                  stroke="#f43f5e"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-medium text-gray-500 dark:text-gray-400">
            Submissions per Day
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={submissionsPerDayData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="submissions" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </Card>
  );
}
