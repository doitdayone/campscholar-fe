"use client";

import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/core/common/select";

const SEMESTERS = ["Spring", "Summer", "Fall"] as const;

type Semester = (typeof SEMESTERS)[number];

interface SemesterSelectProps {
  onChange: (range: {
    from: Date;
    to: Date;
    semester: Semester;
    year: number;
  }) => void;
}

export default function SemesterSelect({ onChange }: SemesterSelectProps) {
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentSemester = getCurrentSemester(currentDate);

  const [selectedYear, setSelectedYear] = useState(currentYear.toString());
  const [selectedSemester, setSelectedSemester] =
    useState<Semester>(currentSemester);

  const years = Array.from({ length: currentYear - 2024 + 1 }, (_, i) =>
    (2024 + i).toString(),
  );

  const handleChange = (year: string, semester: Semester) => {
    const range = getDateRange(parseInt(year), semester);
    onChange({
      ...range,
      semester,
      year: parseInt(year),
    });
  };

  useEffect(() => {
    handleChange(selectedYear, selectedSemester);
  }, [selectedYear, selectedSemester]);

  return (
    <div className="flex items-center gap-2">
      <Select value={selectedYear} onValueChange={(v) => setSelectedYear(v)}>
        <SelectTrigger className="w-[100px]">
          <SelectValue placeholder="Year" />
        </SelectTrigger>
        <SelectContent>
          {years.map((year) => (
            <SelectItem key={year} value={year}>
              {year}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={selectedSemester}
        onValueChange={(v) => setSelectedSemester(v as Semester)}
      >
        <SelectTrigger className="w-[120px]">
          <SelectValue placeholder="Semester" />
        </SelectTrigger>
        <SelectContent>
          {SEMESTERS.map((sem) => (
            <SelectItem key={sem} value={sem}>
              {sem}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

// 🔧 Helpers

function getCurrentSemester(date: Date): Semester {
  const month = date.getMonth() + 1;
  if (month >= 1 && month <= 4) return "Spring";
  if (month >= 5 && month <= 8) return "Summer";
  return "Fall";
}

function getDateRange(year: number, semester: Semester) {
  let from: Date;
  let to: Date;

  switch (semester) {
    case "Spring":
      from = new Date(year, 0, 1); // Jan 1
      to = new Date(year, 3, 30); // Apr 30
      break;
    case "Summer":
      from = new Date(year, 4, 1); // May 1
      to = new Date(year, 7, 31); // Aug 31
      break;
    case "Fall":
      from = new Date(year, 8, 1); // Sep 1
      to = new Date(year, 11, 31); // Dec 31
      break;
  }

  return { from, to };
}
