import { DataTableActiveFiltersProps } from "../data-table/data-table-active-filters-props";
import { Button } from "../button";
import { Badge } from "../badge";
import { X } from "lucide-react";

export function DataTableActiveFiltersTopic({
  sorting,
  onClearSort,
  onClearAllFilters,
}: DataTableActiveFiltersProps) {
  if (sorting.length === 0) return null;

  // Get human-readable column name
  const getColumnName = (id: string) => {
    const columnNames: Record<string, string> = {
      name: "Name",
      difficultyLevel: "Difficulty",
      categories: "Categories",
      point: "Points",
      updatedDate: "Updated Date",
      resolvedStatus: "Status",
      codeTemplate: "Template",
    };
    return columnNames[id] || id;
  };

  return (
    <div className="mb-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium">Active Filters:</span>

        {/* Display sorting */}
        {sorting.map((sort) => (
          <Badge
            key={`sort-${sort.id}`}
            variant="outline"
            className="flex items-center gap-1 border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-700 dark:bg-blue-900 dark:text-blue-300"
          >
            <span className="font-medium">Sort: {getColumnName(sort.id)}</span>
            <span>{sort.desc ? "Descending" : "Ascending"}</span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-4 w-4 p-0 hover:bg-transparent"
              onClick={(e) => {
                e.stopPropagation();
                onClearSort(sort.id);
              }}
            >
              <X className="h-3 w-3" />
              <span className="sr-only">Remove sort</span>
            </Button>
          </Badge>
        ))}

        {/* Display filters */}
        {sorting.length > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="ml-auto"
            onClick={(e) => {
              e.stopPropagation();
              onClearAllFilters();
            }}
          >
            Clear All
          </Button>
        )}
      </div>
    </div>
  );
}
