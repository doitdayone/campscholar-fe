import { Column } from "@tanstack/react-table";

export interface DataTableColumnHeaderProps<TData, TValue> {
  column: Column<TData, TValue>;
  title: string;
  type?: "text" | "number" | "select" | "multiselect" | "date" | "boolean";
  options?: { label: string; value: string | number }[];
  minValue?: number;
  maxValue?: number;
  disableSorting?: boolean;
}