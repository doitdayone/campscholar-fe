import { ColumnFiltersState, SortingState } from "@tanstack/react-table"

export interface DataTableActiveFiltersProps {
  columnFilters: ColumnFiltersState
  sorting: SortingState
  onClearFilter: (id: string) => void
  onClearSort: (id: string) => void
  onClearAllFilters: () => void
}