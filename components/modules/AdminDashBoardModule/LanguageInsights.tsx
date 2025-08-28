"use client";

import { useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card } from "@/components/core/common/card";
import TimeRangeSelect from "./TimeRangeSelect";
import { format } from "date-fns";
import {
  useGetLanguageInsightsQuery,
  useGetDifficultyInsightsQuery,
} from "@/store/queries/admin";

const COLORS = ["#4f46e5", "#10b981", "#f59e0b", "#f43f5e", "#8b5cf6"];

export default function LanguageInsights() {
  const [timeRange, setTimeRange] = useState<{ from: Date; to?: Date }>(() => {
    const today = new Date();
    return { from: today, to: today };
  });

  const from = format(timeRange.from, "yyyy-MM-dd");
  const to = format(timeRange.to ?? timeRange.from, "yyyy-MM-dd");

  const { data: languageData = [], isLoading: loadingLanguages } =
    useGetLanguageInsightsQuery({ from, to });

  const { data: difficultyRaw = [], isLoading: loadingDifficulties } =
    useGetDifficultyInsightsQuery({ from, to });

  const difficultyData = difficultyRaw.map((d) => ({
    name: d.name,
    value: d.value,
  }));

  return (
    <Card className="rounded-lg bg-white p-6 shadow-md dark:bg-gray-800">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Language & Problem Insights</h2>
        <TimeRangeSelect onChange={(range) => setTimeRange(range)} />
      </div>

      <p className="mb-6 text-sm text-muted-foreground">
        Showing data from {format(timeRange.from, "dd/MM/yyyy")} to{" "}
        {format(timeRange.to ?? timeRange.from, "dd/MM/yyyy")}
      </p>

      <div className="space-y-8">
        {/* 🔹 Programming Languages */}
        <div>
          <h3 className="mb-4 text-sm font-medium text-gray-500 dark:text-gray-400">
            Top Programming Languages Used
          </h3>
          <div className="h-64 w-full">
            {loadingLanguages ? (
              <p>Loading...</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={languageData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="name"
                    label
                  >
                    {languageData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* 🔹 Difficulty */}
        <div>
          <h3 className="mb-4 text-sm font-medium text-gray-500 dark:text-gray-400">
            Problems by Difficulty
          </h3>
          <div className="h-64 w-full">
            {loadingDifficulties ? (
              <p>Loading...</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart layout="vertical" data={difficultyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={100}
                    interval={0}
                    tick={{ fontSize: 14 }}
                  />

                  <Tooltip />
                  <Bar dataKey="value">
                    {difficultyData.map((entry, index) => (
                      <Cell
                        key={`bar-cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
