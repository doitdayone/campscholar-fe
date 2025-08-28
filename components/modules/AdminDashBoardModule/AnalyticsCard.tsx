"use client";

import { type ReactNode, useState } from "react";
import { format } from "date-fns";
import TimeRangeSelect from "./TimeRangeSelect";

interface AnalyticsCardProps {
  title: string;
  value: string;
  icon: ReactNode;
}

export default function AnalyticsCard({
  title,
  value,
  icon,
}: AnalyticsCardProps) {
  return (
    <div className="rounded-lg bg-white p-6 shadow-md dark:bg-gray-800">
      <div className="mb-4 flex items-start justify-between">
        <div className="flex items-center">
          <div className="mr-3 text-blue-500 dark:text-blue-400">{icon}</div>
          <h3 className="font-medium text-gray-700 dark:text-gray-300">
            {title}
          </h3>
        </div>
      </div>

      <div className="flex flex-col items-start">
        <p className="text-3xl font-bold">{value}</p>
      </div>
    </div>
  );
}
