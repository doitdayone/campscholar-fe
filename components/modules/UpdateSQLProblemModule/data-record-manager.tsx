"use client";

import type React from "react";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/core/common/alert";
import { Badge } from "@/components/core/common/badge";
import { Button } from "@/components/core/common/button";
import { Calendar } from "@/components/core/common/calendar";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/core/common/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/core/common/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/core/common/dropdown-menu";
import { Input } from "@/components/core/common/input";
import { Label } from "@/components/core/common/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/core/common/popover";
import { ScrollArea } from "@/components/core/common/scroll-area";
import { Switch } from "@/components/core/common/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/core/common/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/core/common/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/core/common/tooltip";
import { toast } from "@/components/core/common/use-toast";
import { cn } from "@/utils/cn";
import { format, isValid, parse } from "date-fns";
import {
  AlertCircle,
  CalendarIcon,
  Check,
  ChevronDown,
  ChevronUp,
  Database,
  FileSpreadsheet,
  FileText,
  Filter,
  Info,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import * as XLSX from "xlsx";

interface Column {
  name: string;
  type: string;
  isPrimary: boolean;
  isNullable: boolean;
  isIdentity: boolean;
  isUnique: boolean;
  defaultValue?: string;
}

interface TableDefinition {
  name: string;
  columns: Column[];
}

interface DataRecordManagerProps {
  sqlSchema: string;
  sqlInserts?: string;
  onExportQueries?: (queries: string) => void;
}

interface SortConfig {
  column: string;
  direction: "asc" | "desc";
}

interface FilterConfig {
  column: string;
  value: string;
}

type EditableCell = {
  tableIndex: number;
  recordIndex: number;
  columnName: string;
  value: any;
} | null;

export default function DataRecordManager({
  sqlSchema,
  sqlInserts = "",
  onExportQueries = () => {},
}: DataRecordManagerProps) {
  const [open, setOpen] = useState(false);

  const [tables, setTables] = useState<TableDefinition[]>([]);
  const [activeTable, setActiveTable] = useState<string>("");
  const [tableData, setTableData] = useState<
    Record<string, Record<string, any>[]>
  >({});
  const [newRecord, setNewRecord] = useState<Record<string, any>>({});
  const [sqlQueries, setSqlQueries] = useState<string>("");
  const [showSqlDialog, setShowSqlDialog] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);
  const [filterConfig, setFilterConfig] = useState<
    Record<string, FilterConfig>
  >({});
  const [editableCell, setEditableCell] = useState<EditableCell>(null);

  // Parse SQL schema when component mounts
  useEffect(() => {
    if (sqlSchema) {
      parseSchema(sqlSchema);
    }
  }, [sqlSchema]);

  // Initialize empty records for each table
  useEffect(() => {
    if (tables.length > 0 && sqlInserts) {
      const parsedData = parseInsertSQL(sqlInserts);
      const updatedData = { ...tableData };

      tables.forEach((table) => {
        if (parsedData[table.name]) {
          updatedData[table.name] = parsedData[table.name];
        }
      });

      setTableData(updatedData);
    }
  }, [tables, sqlInserts]);

  useEffect(() => {
    if (sqlInserts) {
      const parsedData = parseInsertSQL(sqlInserts);
      setTableData((prev) => ({ ...prev, ...parsedData }));
    }
  }, [sqlInserts]);

  const parseInsertSQL = (
    sql: string,
  ): Record<string, Record<string, any>[]> => {
    const insertRegex =
      /INSERT\s+INTO\s+(\w+)\s*\(([^)]+)\)\s*VALUES\s*\(([^)]+)\);/gi;
    const data: Record<string, Record<string, any>[]> = {};

    let match;
    while ((match = insertRegex.exec(sql)) !== null) {
      const tableName = match[1];
      const columns = match[2]
        .split(",")
        .map((col) => col.trim().replace(/[\[\]]/g, ""));
      const values = match[3]
        .split(",")
        .map((val) => val.trim().replace(/^N?'|'$/g, ""));

      const record: Record<string, any> = {};
      columns.forEach((col, index) => {
        record[col] = values[index] || null;
      });

      if (!data[tableName]) data[tableName] = [];
      data[tableName].push(record);
    }

    return data;
  };

  // Reset new record form when active table changes
  useEffect(() => {
    if (activeTable) {
      resetNewRecordForm();
    }
  }, [activeTable]);

  const resetNewRecordForm = () => {
    const emptyRecord: Record<string, any> = {};
    const currentTable = tables.find((t) => t.name === activeTable);
    if (currentTable) {
      currentTable.columns.forEach((col) => {
        // Skip identity columns as they are auto-generated
        if (col.isIdentity) {
        } else if (col.defaultValue) {
          emptyRecord[col.name] = col.defaultValue;
        } else {
          emptyRecord[col.name] = "";
        }
      });
    }
    setNewRecord(emptyRecord);
  };

  const handleCellEdit = (
    tableIndex: number,
    recordIndex: number,
    columnName: string,
    value: any,
  ) => {
    setEditableCell({ tableIndex, recordIndex, columnName, value });
  };

  const saveEditedCell = (newValue: any) => {
    if (!editableCell) return;

    const { tableIndex, recordIndex, columnName } = editableCell;
    const tableName = tables[tableIndex]?.name;

    if (tableName && tableData[tableName]) {
      const updatedRecords = [...tableData[tableName]];
      updatedRecords[recordIndex] = {
        ...updatedRecords[recordIndex],
        [columnName]: newValue,
      };

      setTableData((prev) => ({
        ...prev,
        [tableName]: updatedRecords,
      }));

      generateSqlQueries({
        ...tableData,
        [tableName]: updatedRecords,
      });

      setEditableCell(null);
    }
  };

  const cancelCellEdit = () => {
    setEditableCell(null);
  };

  const handleUpdateDataRecord = () => {
    const queries = tables
      .map((table) => {
        const insertStatements = tableData[table.name]
          ?.map((record) => {
            const columns = Object.keys(record).join(", ");
            const values = Object.values(record)
              .map((value) => `'${value}'`)
              .join(", ");
            return `SET IDENTITY_INSERT ${table.name} ON;\nINSERT INTO ${table.name} (${columns}) VALUES (${values});\nSET IDENTITY_INSERT ${table.name} OFF;`;
          })
          .join("\n");
        return insertStatements;
      })
      .join("\n\n");

    onExportQueries(queries);
    toast({
      title: "Data Record Updated",
      description: "All SQL queries have been exported.",
    });
  };

  const handleSort = (columnName: string) => {
    // Toggle sort direction or set to asc if new column
    let direction: "asc" | "desc" = "asc";

    if (sortConfig && sortConfig.column === columnName) {
      direction = sortConfig.direction === "asc" ? "desc" : "asc";
    }

    setSortConfig({ column: columnName, direction });
  };

  const handleFilter = (
    tableName: string,
    columnName: string,
    value: string,
  ) => {
    if (!value) {
      // Remove filter if value is empty
      const newFilters = { ...filterConfig };
      delete newFilters[`${tableName}-${columnName}`];
      setFilterConfig(newFilters);
    } else {
      setFilterConfig({
        ...filterConfig,
        [`${tableName}-${columnName}`]: { column: columnName, value },
      });
    }
  };

  const getFilteredAndSortedData = (tableName: string) => {
    if (!tableData[tableName]) return [];

    // Apply filters first
    let filteredData = [...tableData[tableName]];

    // Apply table-specific filters
    Object.keys(filterConfig).forEach((key) => {
      if (key.startsWith(`${tableName}-`)) {
        const { column, value } = filterConfig[key];
        filteredData = filteredData.filter((record) => {
          const recordValue = String(record[column] || "").toLowerCase();
          return recordValue.includes(value.toLowerCase());
        });
      }
    });

    // Apply sorting
    if (sortConfig) {
      filteredData.sort((a, b) => {
        const aValue = a[sortConfig.column];
        const bValue = b[sortConfig.column];

        // Handle null/undefined values
        if (aValue === undefined || aValue === null)
          return sortConfig.direction === "asc" ? -1 : 1;
        if (bValue === undefined || bValue === null)
          return sortConfig.direction === "asc" ? 1 : -1;

        // Compare based on type
        if (typeof aValue === "number" && typeof bValue === "number") {
          return sortConfig.direction === "asc"
            ? aValue - bValue
            : bValue - aValue;
        }

        // Default string comparison
        const aString = String(aValue).toLowerCase();
        const bString = String(bValue).toLowerCase();

        return sortConfig.direction === "asc"
          ? aString.localeCompare(bString)
          : bString.localeCompare(aString);
      });
    }

    return filteredData;
  };

  const getColumnType = (tableName: string, columnName: string) => {
    const table = tables.find((t) => t.name === tableName);
    if (!table) return "";

    const column = table.columns.find((c) => c.name === columnName);
    return column?.type.toUpperCase() || "";
  };

  const renderEditableCell = (
    tableName: string,
    record: Record<string, any>,
    columnName: string,
    recordIndex: number,
  ) => {
    const tableIndex = tables.findIndex((t) => t.name === tableName);
    const columnType = getColumnType(tableName, columnName);
    const value = record[columnName];
    const column = tables[tableIndex]?.columns.find(
      (c) => c.name === columnName,
    );

    // Don't make primary key or identity columns editable
    if (column?.isPrimary || column?.isIdentity) {
      return (
        <span className="block max-w-[200px] truncate">{value || ""}</span>
      );
    }

    const isEditing =
      editableCell &&
      editableCell.tableIndex === tableIndex &&
      editableCell.recordIndex === recordIndex &&
      editableCell.columnName === columnName;

    if (isEditing) {
      // Render appropriate editor based on column type
      if (columnType.includes("DATE") || columnType.includes("TIME")) {
        // Date picker
        let dateValue: Date | undefined;
        try {
          if (value) {
            dateValue = parse(value, "yyyy-MM-dd", new Date());
          }
        } catch (e) {
          console.error("Failed to parse date:", e);
        }

        return (
          <div className="flex items-center space-x-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-[130px] justify-start text-left font-normal"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateValue ? format(dateValue, "yyyy-MM-dd") : "Select date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={dateValue}
                  onSelect={(date) =>
                    saveEditedCell(date ? format(date, "yyyy-MM-dd") : "")
                  }
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <Button
              variant="ghost"
              size="icon"
              onClick={cancelCellEdit}
              className="h-8 w-8"
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        );
      } else if (columnType.includes("BOOLEAN") || columnType.includes("BIT")) {
        // Boolean switch
        return (
          <div className="flex items-center space-x-2">
            <Switch
              checked={
                value === true ||
                value === 1 ||
                value === "1" ||
                value?.toLowerCase?.() === "true"
              }
              onCheckedChange={(checked) => saveEditedCell(checked ? 1 : 0)}
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={cancelCellEdit}
              className="h-8 w-8"
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        );
      } else {
        // Default text input
        return (
          <div className="flex items-center space-x-2">
            <Input
              value={editableCell.value || ""}
              onChange={(e) =>
                setEditableCell({ ...editableCell, value: e.target.value })
              }
              className="h-8 w-[150px]"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") saveEditedCell(editableCell.value);
                if (e.key === "Escape") cancelCellEdit();
              }}
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => saveEditedCell(editableCell.value)}
              className="h-8 w-8"
            >
              <Check className="h-4 w-4 text-primary" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={cancelCellEdit}
              className="h-8 w-8"
            >
              <X className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        );
      }
    }

    return (
      <button
        onClick={() =>
          handleCellEdit(tableIndex, recordIndex, columnName, value)
        }
        className="block w-full max-w-[200px] truncate rounded px-1 py-0.5 text-left hover:bg-muted/50"
      >
        {value || ""}
      </button>
    );
  };

  // Simplified schema parsing based on the example
  const parseSchema = (schema: string) => {
    const cleanedSchema = schema
      .replace(/--.*$/gm, "")
      .replace(/\s+/g, " ")
      .trim();
    const tableRegex = /CREATE TABLE \[([^\]]+)\]\s*\(([^;]+)\)/gi;
    const parsedTables: TableDefinition[] = [];

    let match;
    while ((match = tableRegex.exec(cleanedSchema)) !== null) {
      const tableName = match[1];
      const columnsContent = match[2];
      const columns: Column[] = [];

      const columnRegex = /\[([^\]]+)\]\s+(\w+(?:\([^)]+\))?)([^,]*)(?:,|$)/g;
      let columnMatch;

      while ((columnMatch = columnRegex.exec(columnsContent)) !== null) {
        const [_, colName, colType, constraints] = columnMatch;
        const isPrimary = /PRIMARY KEY/i.test(constraints);
        const isNullable = !/NOT NULL/i.test(constraints);
        const isIdentity = /IDENTITY/i.test(constraints);
        const isUnique = /UNIQUE/i.test(constraints);
        const isForeignKey = /^fk_/i.test(colName);

        if (!isForeignKey) {
          columns.push({
            name: colName,
            type: colType,
            isPrimary,
            isNullable,
            isIdentity: false, // Disable automatic identity generation
            isUnique,
          });
        }
      }

      parsedTables.push({
        name: tableName,
        columns,
      });
    }

    setTables(parsedTables);
    if (parsedTables.length > 0) setActiveTable(parsedTables[0].name);
  };

  const handleAddRecord = () => {
    const currentTable = tables.find((t) => t.name === activeTable);
    if (!currentTable) return;

    const missingRequiredFields = currentTable.columns.filter(
      (col) => !col.isNullable && !newRecord[col.name],
    );

    if (missingRequiredFields.length > 0) {
      toast({
        title: "Missing Required Fields",
        description: `Please fill in all required fields: ${missingRequiredFields.map((f) => f.name).join(", ")}`,
        variant: "destructive",
      });
      return;
    }

    const updatedData = {
      ...tableData,
      [activeTable]: [...(tableData[activeTable] || []), newRecord],
    };

    setTableData(updatedData);
    setNewRecord({});
    toast({
      title: "Record Added",
      description: `Added new record to ${activeTable} table.`,
    });
  };

  const handleDeleteRecord = (index: number) => {
    const updatedRecords = [...tableData[activeTable]];
    updatedRecords.splice(index, 1);

    const updatedData = {
      ...tableData,
      [activeTable]: updatedRecords,
    };

    setTableData(updatedData);
    generateSqlQueries(updatedData);

    toast({
      title: "Record Deleted",
      description: `Removed record from ${activeTable} table.`,
    });
  };

  const handleDownloadTemplate = (format: "csv" | "xlsx") => {
    const currentTable = tables.find((t) => t.name === activeTable);
    if (!currentTable) return;

    // Get columns excluding identity columns
    const columns = currentTable.columns
      .filter((col) => !col.isIdentity)
      .map((col) => ({
        name: col.name,
        required: !col.isNullable,
        type: col.type,
      }));

    if (format === "csv") {
      // Create CSV header
      const headers = columns
        .map((col) =>
          col.required
            ? `${col.name} (Required - ${col.type})`
            : `${col.name} (${col.type})`,
        )
        .join(",");
      const csvContent = `data:text/csv;charset=utf-8,${headers}\n`;

      // Create download link
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `${activeTable}_template.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      // Create Excel workbook
      const wb = XLSX.utils.book_new();

      // Create worksheet with headers
      const wsData = [
        columns.map((col) =>
          col.required
            ? `${col.name} (Required - ${col.type})`
            : `${col.name} (${col.type})`,
        ),
      ];

      const ws = XLSX.utils.aoa_to_sheet(wsData);

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(wb, ws, activeTable);

      // Generate Excel file and trigger download
      XLSX.writeFile(wb, `${activeTable}_template.xlsx`);
    }

    toast({
      title: "Template Downloaded",
      description: `${format.toUpperCase()} template for ${activeTable} has been downloaded.`,
    });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const currentTable = tables.find((t) => t.name === activeTable);
    if (!currentTable) return;

    const fileExt = file.name.split(".").pop()?.toLowerCase();

    if (fileExt === "csv") {
      // Handle CSV file
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const csvData = e.target?.result as string;
          const records = parseCSV(csvData, currentTable);
          updateTableWithRecords(records);
        } catch (error) {
          console.error(error);
          toast({
            title: "Error Parsing CSV",
            description:
              "Failed to parse the CSV file. Please check the format.",
            variant: "destructive",
          });
        }
      };
      reader.readAsText(file);
    } else if (fileExt === "xlsx" || fileExt === "xls") {
      // Handle Excel file
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: "array" });

          // Get first sheet
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];

          // Convert to JSON
          const jsonData = XLSX.utils.sheet_to_json(worksheet);

          // Process records
          const records = processExcelRecords(jsonData, currentTable);
          updateTableWithRecords(records);
        } catch (error) {
          console.error(error);
          toast({
            title: "Error Parsing Excel File",
            description:
              "Failed to parse the Excel file. Please check the format.",
            variant: "destructive",
          });
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      toast({
        title: "Unsupported File Format",
        description: "Please upload a CSV or Excel file.",
        variant: "destructive",
      });
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const parseCSV = (csvData: string, table: TableDefinition) => {
    const lines = csvData.split("\n");
    const headers = lines[0].split(",").map((h) =>
      h
        .trim()
        .replace(/ $$Required.*$$$/, "")
        .replace(/ $$.*$$$/, ""),
    );

    const records: Record<string, any>[] = [];

    // Parse CSV data starting from line 1 (skipping headers)
    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;

      const values = lines[i].split(",");
      const record: Record<string, any> = {};

      headers.forEach((header, index) => {
        // Find the corresponding column in the table schema
        const column = table.columns.find((col) => col.name === header);
        if (column && !column.isIdentity) {
          record[header] = values[index]?.trim() || "";
        }
      });

      records.push(record);
    }

    return records;
  };

  const processExcelRecords = (jsonData: any[], table: TableDefinition) => {
    return jsonData.map((row) => {
      const record: Record<string, any> = {};

      // Process each column in the table
      table.columns.forEach((column) => {
        if (!column.isIdentity) {
          // Find the corresponding field in the Excel data
          // Handle both normal column names and "Column (Required)" format
          const fieldName = Object.keys(row).find(
            (key) =>
              key === column.name ||
              key.startsWith(`${column.name} (Required`) ||
              key.startsWith(`${column.name} (`),
          );

          if (fieldName && row[fieldName] !== undefined) {
            record[column.name] = row[fieldName];
          } else {
            record[column.name] = "";
          }
        }
      });

      return record;
    });
  };

  const updateTableWithRecords = (records: Record<string, any>[]) => {
    // Validate required fields
    const currentTable = tables.find((t) => t.name === activeTable);
    if (!currentTable) return;

    const invalidRecords = records.filter((record) => {
      return currentTable.columns
        .filter((col) => !col.isNullable && !col.isIdentity)
        .some((col) => !record[col.name] || record[col.name] === "");
    });

    if (invalidRecords.length > 0) {
      toast({
        title: "Invalid Records Found",
        description: `${invalidRecords.length} records are missing required fields and will be skipped.`,
      });
    }

    // Filter out invalid records
    const validRecords = records.filter((record) => {
      return !currentTable.columns
        .filter((col) => !col.isNullable && !col.isIdentity)
        .some((col) => !record[col.name] || record[col.name] === "");
    });

    // Update table data
    const updatedData = {
      ...tableData,
      [activeTable]: [...(tableData[activeTable] || []), ...validRecords],
    };

    setTableData(updatedData);
    generateSqlQueries(updatedData);

    toast({
      title: "Import Successful",
      description: `Imported ${validRecords.length} records to ${activeTable} table.`,
    });
  };

  const generateSqlQueries = (data: Record<string, Record<string, any>[]>) => {
    let queries = "";

    // Process each table
    Object.keys(data).forEach((tableName) => {
      const records = data[tableName];
      if (records.length === 0) return;

      const table = tables.find((t) => t.name === tableName);
      if (!table) return;

      // Generate INSERT statements for each record
      records.forEach((record) => {
        const columns = Object.keys(record)
          .filter((col) => {
            // Filter out identity columns and empty values for nullable columns
            const column = table.columns.find((c) => c.name === col);
            return (
              column &&
              !column.isIdentity &&
              !(column.isNullable && record[col] === "")
            );
          })
          .map((col) => `[${col}]`)
          .join(", ");

        const values = Object.keys(record)
          .filter((col) => {
            // Filter out identity columns and empty values for nullable columns
            const column = table.columns.find((c) => c.name === col);
            return (
              column &&
              !column.isIdentity &&
              !(column.isNullable && record[col] === "")
            );
          })
          .map((col) => {
            const column = table.columns.find((c) => c.name === col);
            const value = record[col];

            if (value === "" && column?.isNullable) {
              return "NULL";
            }

            // Format value based on column type
            const type = column?.type.toUpperCase() || "";

            // String types
            if (
              type.includes("CHAR") ||
              type.includes("TEXT") ||
              type.includes("VARCHAR") ||
              type.includes("NVARCHAR") ||
              type.includes("NCHAR")
            ) {
              return `N'${value.replace(/'/g, "''")}'`;
            }

            // Date/Time types
            else if (type.includes("DATE") || type.includes("TIME")) {
              let formattedDate = null;

              if (value) {
                // Try to parse the date using common formats
                const parsedDate = parse(value, "yyyy-MM-dd", new Date());

                if (isValid(parsedDate)) {
                  formattedDate = format(parsedDate, "yyyy-MM-dd");
                }
              }

              return formattedDate ? `'${formattedDate}'` : "NULL";
            }

            // Boolean type
            else if (type.includes("BOOLEAN") || type.includes("BIT")) {
              return value === true || value === 1 || value === "1" ? "1" : "0";
            }

            // Binary types
            else if (
              type.includes("BINARY") ||
              type.includes("BLOB") ||
              type.includes("IMAGE")
            ) {
              return `0x${value}`;
            }

            // JSON type
            else if (type.includes("JSON")) {
              try {
                // Ensure it's valid JSON
                const jsonObj =
                  typeof value === "string" ? JSON.parse(value) : value;
                return `'${JSON.stringify(jsonObj).replace(/'/g, "''")}'`;
              } catch (e) {
                return `'${value.replace(/'/g, "''")}'`;
              }
            }

            // UUID/UNIQUEIDENTIFIER
            else if (
              type.includes("UUID") ||
              type.includes("UNIQUEIDENTIFIER")
            ) {
              return `'${value}'`;
            }

            // ENUM/SET
            else if (type.includes("ENUM") || type.includes("SET")) {
              return `'${value.replace(/'/g, "''")}'`;
            }

            // Numeric types (default)
            else {
              return value;
            }
          })
          .join(", ");

        if (columns && values) {
          queries += `INSERT INTO [${tableName}] (${columns}) VALUES (${values});\n`;
        }
      });

      queries += "\n";
    });

    setSqlQueries(queries);
    onExportQueries(queries);
    return queries;
  };

  const handleCopyQueries = () => {
    navigator.clipboard.writeText(sqlQueries);
    toast({
      title: "Copied to Clipboard",
      description: "SQL queries have been copied to clipboard.",
    });
  };

  const handleExportQueries = () => {
    // Generate fresh queries
    generateSqlQueries(tableData);

    // Show dialog with queries
    setShowSqlDialog(true);

    // Notify parent component
    onExportQueries(sqlQueries);

    toast({
      title: "SQL Queries Generated",
      description: "Your INSERT statements are ready to use.",
    });
  };

  return (
    <div className="space-y-6">
      {tables.length === 0 ? (
        <div className="flex h-64 items-center justify-center">
          <div className="text-center">
            <Database className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="mb-2 text-lg font-medium">Loading Tables...</h3>
            <p className="text-muted-foreground">
              Please wait while we process your database schema.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Database Tables</h2>
            <div className="flex items-center gap-2">
              <Button
                variant="default"
                onClick={handleUpdateDataRecord}
                disabled={Object.values(tableData).every(
                  (records) => records.length === 0,
                )}
              >
                <Database className="mr-2 h-4 w-4" />
                Update Data Record
              </Button>
            </div>
          </div>

          <Tabs value={activeTable} onValueChange={setActiveTable}>
            <TabsList className="mb-4 flex h-auto flex-wrap">
              {tables.map((table) => (
                <TabsTrigger
                  key={table.name}
                  value={table.name}
                  className="mb-1"
                >
                  {table.name}
                  {tableData[table.name]?.length > 0 && (
                    <Badge variant="secondary" className="ml-2">
                      {tableData[table.name].length}
                    </Badge>
                  )}
                </TabsTrigger>
              ))}
            </TabsList>

            {tables.map((table) => (
              <TabsContent key={table.name} value={table.name}>
                <div className="grid gap-6 md:grid-cols-2">
                  {/* Data Entry Form */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <Plus className="mr-2 h-5 w-5" />
                        Add New Record
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 gap-4">
                        {table.columns.map((column) => (
                          <div key={column.name} className="space-y-2">
                            <div className="flex items-center">
                              <Label
                                htmlFor={`new-${column.name}`}
                                className="flex items-center"
                              >
                                {column.name}
                                {!column.isNullable && !column.isIdentity && (
                                  <span className="ml-1 text-destructive">
                                    *
                                  </span>
                                )}
                                {column.isPrimary && (
                                  <Badge
                                    variant="outline"
                                    className="ml-2 text-xs"
                                  >
                                    Primary Key
                                  </Badge>
                                )}
                                {column.isIdentity && (
                                  <Badge
                                    variant="outline"
                                    className="ml-2 text-xs"
                                  >
                                    Identity
                                  </Badge>
                                )}
                              </Label>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Info className="ml-2 h-4 w-4 text-muted-foreground" />
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Type: {column.type}</p>
                                    {column.isNullable && <p>Nullable: Yes</p>}
                                    {column.isUnique && <p>Unique: Yes</p>}
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                            <Input
                              id={`new-${column.name}`}
                              value={newRecord[column.name] || ""}
                              onChange={(e) =>
                                setNewRecord({
                                  ...newRecord,
                                  [column.name]: e.target.value,
                                })
                              }
                              placeholder={`Enter ${column.name}`}
                              required={
                                !column.isNullable && !column.isIdentity
                              }
                              className={cn(
                                column.isIdentity &&
                                  "bg-muted text-muted-foreground",
                              )}
                            />
                          </div>
                        ))}
                      </div>
                      <div className="mt-6 flex items-center gap-2">
                        <Button onClick={handleAddRecord} className="flex-1">
                          <Plus className="mr-2 h-4 w-4" />
                          Add Record
                        </Button>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => handleDownloadTemplate("csv")}
                              >
                                <FileText className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              Download CSV Template
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => handleDownloadTemplate("xlsx")}
                              >
                                <FileSpreadsheet className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              Download Excel Template
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Dialog open={open} onOpenChange={setOpen}>
                                <DialogTrigger asChild>
                                  <Button variant="outline" size="icon">
                                    <Upload className="h-4 w-4" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="p-6">
                                  <DialogHeader>
                                    <DialogTitle>Import Data</DialogTitle>
                                  </DialogHeader>
                                  <div
                                    className="cursor-pointer rounded-lg border-2 border-dashed border-gray-300 p-6 text-center"
                                    onClick={() =>
                                      fileInputRef.current?.click()
                                    }
                                    onDrop={(e) => {
                                      e.preventDefault();
                                      if (e.dataTransfer.files.length) {
                                        const file = e.dataTransfer.files[0];
                                        const event = {
                                          target: { files: [file] },
                                        } as any;
                                        handleFileUpload(event);
                                      }
                                    }}
                                    onDragOver={(e) => e.preventDefault()}
                                  >
                                    <p>
                                      Drag & drop your file here or click to
                                      browse
                                    </p>
                                  </div>
                                  <input
                                    type="file"
                                    accept=".csv,.xlsx,.xls"
                                    ref={fileInputRef}
                                    className="hidden"
                                    onChange={handleFileUpload}
                                  />
                                </DialogContent>
                              </Dialog>
                            </TooltipTrigger>
                            <TooltipContent>Import Data</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Data Table */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <Database className="mr-2 h-5 w-5" />
                        {table.name} Records
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {tableData[activeTable]?.length > 0 ? (
                        <div className="overflow-x-scroll rounded-md border">
                          <ScrollArea className="h-[400px]">
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  {table.columns.map((column) => (
                                    <TableHead
                                      key={column.name}
                                      className="whitespace-nowrap"
                                    >
                                      <div className="flex items-center space-x-1">
                                        <span>{column.name}</span>
                                        {column.isPrimary && (
                                          <span className="ml-1 text-primary">
                                            *
                                          </span>
                                        )}
                                        <div className="ml-1 flex flex-col">
                                          <button
                                            onClick={() =>
                                              handleSort(column.name)
                                            }
                                            className="flex h-3 w-3 items-center justify-center"
                                          >
                                            <ChevronUp
                                              className={cn(
                                                "h-3 w-3",
                                                sortConfig?.column ===
                                                  column.name &&
                                                  sortConfig.direction === "asc"
                                                  ? "text-primary"
                                                  : "text-muted-foreground",
                                              )}
                                            />
                                          </button>
                                          <button
                                            onClick={() =>
                                              handleSort(column.name)
                                            }
                                            className="flex h-3 w-3 items-center justify-center"
                                          >
                                            <ChevronDown
                                              className={cn(
                                                "h-3 w-3",
                                                sortConfig?.column ===
                                                  column.name &&
                                                  sortConfig.direction ===
                                                    "desc"
                                                  ? "text-primary"
                                                  : "text-muted-foreground",
                                              )}
                                            />
                                          </button>
                                        </div>
                                        <DropdownMenu>
                                          <DropdownMenuTrigger asChild>
                                            <Button
                                              variant="ghost"
                                              size="icon"
                                              className="ml-1 h-6 w-6"
                                            >
                                              <Filter
                                                className={cn(
                                                  "h-3 w-3",
                                                  filterConfig[
                                                    `${activeTable}-${column.name}`
                                                  ]
                                                    ? "text-primary"
                                                    : "text-muted-foreground",
                                                )}
                                              />
                                            </Button>
                                          </DropdownMenuTrigger>
                                          <DropdownMenuContent
                                            align="start"
                                            className="w-[200px]"
                                          >
                                            <div className="p-2">
                                              <Input
                                                placeholder="Filter value..."
                                                value={
                                                  filterConfig[
                                                    `${activeTable}-${column.name}`
                                                  ]?.value || ""
                                                }
                                                onChange={(e) =>
                                                  handleFilter(
                                                    activeTable,
                                                    column.name,
                                                    e.target.value,
                                                  )
                                                }
                                                className="mb-2"
                                              />
                                              {filterConfig[
                                                `${activeTable}-${column.name}`
                                              ] && (
                                                <Button
                                                  variant="ghost"
                                                  size="sm"
                                                  className="w-full justify-start text-destructive"
                                                  onClick={() =>
                                                    handleFilter(
                                                      activeTable,
                                                      column.name,
                                                      "",
                                                    )
                                                  }
                                                >
                                                  Clear filter
                                                </Button>
                                              )}
                                            </div>
                                          </DropdownMenuContent>
                                        </DropdownMenu>
                                      </div>
                                    </TableHead>
                                  ))}
                                  <TableHead className="w-[80px]">
                                    Actions
                                  </TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {getFilteredAndSortedData(activeTable).map(
                                  (record, index) => (
                                    <TableRow key={index}>
                                      {table.columns.map((column) => (
                                        <TableCell
                                          key={column.name}
                                          className="py-2"
                                        >
                                          {renderEditableCell(
                                            activeTable,
                                            record,
                                            column.name,
                                            index,
                                          )}
                                        </TableCell>
                                      ))}
                                      <TableCell>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          onClick={() =>
                                            handleDeleteRecord(index)
                                          }
                                          className="h-8 w-8"
                                        >
                                          <Trash2 className="h-4 w-4 text-destructive" />
                                        </Button>
                                      </TableCell>
                                    </TableRow>
                                  ),
                                )}
                              </TableBody>
                            </Table>
                          </ScrollArea>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                          <div className="mb-4 rounded-full bg-muted p-3">
                            <Database className="h-6 w-6 text-muted-foreground" />
                          </div>
                          <h3 className="mb-2 text-lg font-medium">
                            No Records
                          </h3>
                          <p className="mb-4 max-w-md text-muted-foreground">
                            Add a new record or import data from a CSV/Excel
                            file.
                          </p>
                        </div>
                      )}
                    </CardContent>
                    {tableData[activeTable]?.length > 0 && (
                      <CardFooter className="border-t px-6 py-3">
                        <div className="text-sm text-muted-foreground">
                          {tableData[activeTable].length} records in this table
                        </div>
                      </CardFooter>
                    )}
                  </Card>
                </div>
              </TabsContent>
            ))}
          </Tabs>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Important</AlertTitle>
            <AlertDescription>
              Make sure to generate and save your SQL queries before closing
              this page. Your data is not automatically saved to the database.
            </AlertDescription>
          </Alert>
        </>
      )}
    </div>
  );
}
