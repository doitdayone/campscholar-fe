import { Table } from "@tanstack/react-table"

export interface DataTableToolbarProps<TData> {
  table: Table<TData>
  onSearchChange?: (value: string) => void
  onResetFilters?: () => void
}