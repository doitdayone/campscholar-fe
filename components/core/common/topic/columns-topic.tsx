import { ColumnDef } from "@tanstack/react-table";
import { format, parseISO } from "date-fns";
import { CheckCircle, CircleX } from "lucide-react";
import { Badge } from "../badge";
import DataTableColumnHeaderTopic from "./data-table-column-topic";

const ColumnsTopic: ColumnDef<any>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <DataTableColumnHeaderTopic column={column} title="Name" type="text" />
    ),
    cell: ({ row }) => (
      <div className="max-w-[400px] truncate font-medium">
        {row.getValue("name")}
      </div>
    ),
    enableHiding: true,
  },
  {
    accessorKey: "numberOfProblems",
    header: ({ column }) => (
      <div className="flex items-center space-x-2">
        <span className="font-medium">Problems</span>
      </div>
    ),
    cell: ({ row }) => {
      const numberOfProblems = row.getValue("numberOfProblems") as number;
      return (
        <div className="font-medium">
          <Badge className="font-medium" variant="secondary">
            {numberOfProblems}
          </Badge>
        </div>
      );
    },
    enableHiding: true,
  },
  {
    accessorKey: "updatedDate",
    header: ({ column }) => (
      <DataTableColumnHeaderTopic column={column} title="Updated" type="date" />
    ),
    cell: ({ row }) => {
      const dateStr = row.getValue("updatedDate") as string;
      const date = parseISO(dateStr);

      return (
        <div className="text-sm font-medium text-muted-foreground">
          {format(date, "dd MMM yyyy")}
        </div>
      );
    },
    enableHiding: true,
  },
  {
    accessorKey: "isExamMode",
    header: ({ column }) => (
      <DataTableColumnHeaderTopic
        column={column}
        title="Exam Mode"
        type="text"
      />
    ),
    cell: ({ row }) => {
      return (
        <div className="max-w-[400px] truncate font-medium">
          {row.getValue("isExamMode") ? (
            <CheckCircle className="text-green-500" />
          ) : (
            <CircleX className="text-orange-600" />
          )}
        </div>
      );
    },
    enableHiding: true,
  },
  {
    accessorKey: "id",
    header: "ID",
    enableHiding: true,
    enableColumnFilter: false,
    enableSorting: false,
    size: 0,
    meta: { hidden: true },
  },
];

export default ColumnsTopic;
