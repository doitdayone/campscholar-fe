"use client";

import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/core/common/select";

interface WeekSelectProps {
  onChange: (
    year: number,
    week: number,
    range: { from: Date; to: Date },
  ) => void;
}

export default function WeekSelect({ onChange }: WeekSelectProps) {
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentWeek = getWeekNumber(currentDate);

  const [selectedYear, setSelectedYear] = useState(currentYear.toString());
  const [selectedWeek, setSelectedWeek] = useState(currentWeek.toString());

  const years = Array.from({ length: currentYear - 2024 + 1 }, (_, i) =>
    (2024 + i).toString(),
  );

  const maxWeek =
    Number(selectedYear) === currentYear
      ? currentWeek
      : getWeeksInYear(Number(selectedYear));

  const weeks = Array.from({ length: maxWeek }, (_, i) => i + 1);

  useEffect(() => {
    const fromTo = getWeekDateRange(Number(selectedYear), Number(selectedWeek));
    onChange(Number(selectedYear), Number(selectedWeek), fromTo);
  }, [selectedYear, selectedWeek]);

  const currentWeekRange = getWeekDateRange(
    Number(selectedYear),
    Number(selectedWeek),
  );

  return (
    <div className="flex items-center gap-2">
      <Select value={selectedYear} onValueChange={setSelectedYear}>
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

      <Select value={selectedWeek} onValueChange={setSelectedWeek}>
        <SelectTrigger className="w-[180px]">
          <SelectValue>
            {Number(selectedWeek) === currentWeek &&
            Number(selectedYear) === currentYear
              ? "This Week"
              : `Week ${selectedWeek}`}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {weeks.map((week) => {
            const isCurrentWeek =
              Number(week) === currentWeek &&
              Number(selectedYear) === currentYear;
            const { from, to } = getWeekDateRange(
              Number(selectedYear),
              Number(week),
            );
            return (
              <SelectItem key={week} value={week.toString()}>
                {isCurrentWeek ? "This Week" : `Week ${week}`} –{" "}
                {from.toLocaleDateString()} to {to.toLocaleDateString()}
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
}

// --- Utils ---

function getWeekNumber(date: Date) {
  const monday = getFirstMonday(date.getFullYear());
  const diff = date.getTime() - monday.getTime();
  const oneWeek = 7 * 24 * 60 * 60 * 1000;
  return Math.floor(diff / oneWeek) + 1;
}

function getWeeksInYear(year: number) {
  const firstMonday = getFirstMonday(year);
  const lastDay = new Date(year, 11, 31);
  const diff = lastDay.getTime() - firstMonday.getTime();
  return Math.floor(diff / (7 * 24 * 60 * 60 * 1000)) + 1;
}

function getFirstMonday(year: number) {
  let date = new Date(year, 0, 1); // Jan 1
  while (date.getDay() !== 1) {
    date.setDate(date.getDate() + 1);
  }
  return date;
}

function getWeekDateRange(year: number, week: number) {
  const firstMonday = getFirstMonday(year);
  const from = new Date(firstMonday);
  from.setDate(firstMonday.getDate() + (week - 1) * 7);

  const to = new Date(from);
  to.setDate(from.getDate() + 6);

  return { from, to };
}
