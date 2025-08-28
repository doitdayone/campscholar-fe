import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/core/common/table";
import { useDataTable } from "@/hooks/useDataTable";
import {
  Topic,
  TopicByInstructorQueryRequest,
  useGetAllTopicsByInstructorQuery,
} from "@/store/queries/topic";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { useSelector } from "react-redux";
import { DataTableActiveFiltersTopic } from "./data-table-active-filters-topic";
import { DataTablePaginationTopic } from "./data-table-pagination-topic";
import { DataTableToolbarTopic } from "./data-table-toolbar-topic";

interface DataTableProps {
  columns: ColumnDef<any>[];
}

const DataTableTopic = ({ columns }: DataTableProps): JSX.Element => {
  const router = useRouter();

  const instructorId = useSelector((state: any) => state.user.userId);

  const {
    state,
    setSorting,
    setColumnFilters,
    setColumnVisibility,
    setPagination,
    setGlobalFilter,
    resetFilters,
    clearFilter,
    clearSort,
    tableData,
    pageCount,
    isLoading,
    isFetching,
  } = useDataTable<Topic, TopicByInstructorQueryRequest>(
    useGetAllTopicsByInstructorQuery,
    {
      instructorId,
    },
  );

  const isTableLoading = useMemo(
    () => isLoading || (isFetching && tableData.length === 0),
    [isLoading, isFetching, tableData],
  );

  const table = useReactTable({
    data: tableData,
    columns,
    state: {
      sorting: state.sorting,
      columnFilters: state.columnFilters,
      columnVisibility: {
        categories: false,
        id: false,
        ...state.columnVisibility,
      },
      pagination: state.pagination,
    },
    pageCount,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true,
  });

  const handleRowClick = (id: string) => {
    console.log("handleRowClick" + id);
    router.push(`/administration/topics/${id}`);
  };

  return (
    <div className="space-y-4">
      <DataTableToolbarTopic
        table={table}
        onSearchChange={setGlobalFilter}
        onResetFilters={resetFilters}
      />

      {(state.columnFilters.length > 0 || state.sorting.length > 0) && (
        <DataTableActiveFiltersTopic
          columnFilters={state.columnFilters}
          sorting={state.sorting}
          onClearFilter={clearFilter}
          onClearSort={clearSort}
          onClearAllFilters={resetFilters}
        />
      )}

      <div className="relative rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isTableLoading ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  onClick={() => handleRowClick(row.getValue("id"))}
                  className="cursor-pointer hover:bg-muted/50"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <DataTablePaginationTopic
        table={table}
        isLoading={isLoading || isFetching}
      />
    </div>
  );
};

export default DataTableTopic;
