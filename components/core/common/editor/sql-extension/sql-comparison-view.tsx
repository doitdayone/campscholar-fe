import React, { useState } from "react"
import { CheckCircle, ChevronDown, ChevronUp, XCircle } from "lucide-react"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../../table"
import { cn } from "@/utils/cn"
import { Button } from "../../button"

interface SQLComparisonViewProps {
  result: any
}

const INITIAL_ROWS_TO_SHOW = 5

export function SQLComparisonView({ result }: SQLComparisonViewProps) {
  const [showAllRows, setShowAllRows] = useState(false)
  const [showAllHeaders, setShowAllHeaders] = useState(false)

  if (!result) return null

  const hasHeaders =
    result.headers && result.expectedHeaders && result.headers.length > 0 && result.expectedHeaders.length > 0

  const hasResults =
    result.result && result.expectedResult && result.result.length > 0 && result.expectedResult.length > 0

  if (!hasHeaders || !hasResults) return null

  // Check if headers match
  const headersMatch = JSON.stringify(result.headers) === JSON.stringify(result.expectedHeaders)

  // Check if results match
  const resultsMatch = JSON.stringify(result.result) === JSON.stringify(result.expectedResult)

  // Determine the maximum number of columns
  const maxColumns = Math.max(result.headers.length, result.expectedHeaders.length)

  // Determine if we have many columns
  const hasManyColumns = maxColumns > 5

  // Columns to display based on view state
  const columnsToShow = showAllHeaders ? maxColumns : Math.min(5, maxColumns)

  // Determine the maximum number of rows
  const maxRows = Math.max(result.result.length, result.expectedResult.length)

  // Determine if we have many rows
  const hasManyRows = maxRows > INITIAL_ROWS_TO_SHOW

  // Rows to display based on view state
  const rowsToShow = showAllRows ? maxRows : Math.min(INITIAL_ROWS_TO_SHOW, maxRows)

  return (
    <div className="w-full rounded-md border p-4 transition-colors">
      <h3 className="mb-4 text-lg font-bold">Detailed Comparison</h3>

      {/* Headers comparison */}
      <div className="mb-4">
        <h4 className="mb-2 text-sm font-bold text-slate-700 dark:text-slate-300">
          Headers Comparison
          {headersMatch ? (
            <span className="ml-2 inline-flex items-center text-green-600 dark:text-green-400">
              <CheckCircle className="mr-1 h-4 w-4" /> Match
            </span>
          ) : (
            <span className="ml-2 inline-flex items-center text-red-600 dark:text-red-400">
              <XCircle className="mr-1 h-4 w-4" /> Mismatch
            </span>
          )}
        </h4>

        <div className="overflow-x-auto rounded-md border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-slate-200 dark:border-slate-700">
                <TableHead className="w-1/4 border-r border-slate-200 px-3 py-2 dark:border-slate-700">Type</TableHead>
                {Array.from({ length: columnsToShow }).map((_, i) => (
                  <TableHead key={i} className="px-3 py-2 text-center">
                    Column {i + 1}
                  </TableHead>
                ))}
                {hasManyColumns && !showAllHeaders && (
                  <TableHead className="px-3 py-2 text-center text-muted-foreground">
                    +{maxColumns - columnsToShow} more
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow className="border-b border-slate-200 dark:border-slate-700">
                <TableCell className="border-r border-slate-200 font-medium dark:border-slate-700">
                  Your Headers
                </TableCell>
                {Array.from({ length: columnsToShow }).map((_, i) => (
                  <TableCell
                    key={i}
                    className={cn(
                      "px-3 py-2 text-center",
                      result.expectedHeaders[i] !== undefined &&
                        result.headers[i] !== result.expectedHeaders[i] &&
                        "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400",
                    )}
                  >
                    {result.headers[i] !== undefined ? result.headers[i] : "—"}
                  </TableCell>
                ))}
                {hasManyColumns && !showAllHeaders && <TableCell className="px-3 py-2 text-center">...</TableCell>}
              </TableRow>
              <TableRow>
                <TableCell className="border-r border-slate-200 font-medium dark:border-slate-700">
                  Expected Headers
                </TableCell>
                {Array.from({ length: columnsToShow }).map((_, i) => (
                  <TableCell
                    key={i}
                    className={cn(
                      "px-3 py-2 text-center",
                      result.headers[i] !== undefined &&
                        result.headers[i] !== result.expectedHeaders[i] &&
                        "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400",
                    )}
                  >
                    {result.expectedHeaders[i] !== undefined ? result.expectedHeaders[i] : "—"}
                  </TableCell>
                ))}
                {hasManyColumns && !showAllHeaders && <TableCell className="px-3 py-2 text-center">...</TableCell>}
              </TableRow>
            </TableBody>
          </Table>
        </div>

        {hasManyColumns && (
          <div className="mt-2 flex justify-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAllHeaders(!showAllHeaders)}
              className="flex items-center gap-1 text-xs"
            >
              {showAllHeaders ? (
                <>
                  <ChevronUp className="h-3 w-3" />
                  Show Less Columns
                </>
              ) : (
                <>
                  <ChevronDown className="h-3 w-3" />
                  Show All Columns ({maxColumns})
                </>
              )}
            </Button>
          </div>
        )}
      </div>

      {/* Data comparison - only show if there are differences or user wants to see details */}
      {!resultsMatch && (
        <div>
          <h4 className="mb-2 text-sm font-bold text-slate-700 dark:text-slate-300">
            Data Comparison
            <span className="ml-2 inline-flex items-center text-red-600 dark:text-red-400">
              <XCircle className="mr-1 h-4 w-4" /> Mismatch
            </span>
          </h4>

          <div className="overflow-x-auto rounded-md border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-slate-200 dark:border-slate-700">
                  <TableHead className="w-1/6 border-r border-slate-200 px-3 py-2 dark:border-slate-700">Row</TableHead>
                  <TableHead className="w-1/6 border-r border-slate-200 px-3 py-2 dark:border-slate-700">
                    Type
                  </TableHead>
                  {result.headers.slice(0, columnsToShow).map((header: string, i: number) => (
                    <TableHead key={i} className="px-3 py-2 text-center">
                      {header}
                    </TableHead>
                  ))}
                  {hasManyColumns && !showAllHeaders && (
                    <TableHead className="px-3 py-2 text-center text-muted-foreground">
                      +{result.headers.length - columnsToShow} more
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.from({ length: rowsToShow }).map((_, rowIndex) => (
                  <React.Fragment key={rowIndex}>
                    {/* Your result row */}
                    <TableRow className="border-b border-slate-200 dark:border-slate-700">
                      {rowIndex === 0 || rowIndex % 2 === 0 ? (
                        <TableCell
                          rowSpan={2}
                          className="border-r border-slate-200 text-center font-medium dark:border-slate-700"
                        >
                          {rowIndex + 1}
                        </TableCell>
                      ) : null}
                      <TableCell className="border-r border-slate-200 font-medium dark:border-slate-700">
                        Your Result
                      </TableCell>
                      {result.headers.slice(0, columnsToShow).map((_: any, colIndex: number) => {
                        const yourValue = result.result[rowIndex]?.[colIndex]
                        const expectedValue = result.expectedResult[rowIndex]?.[colIndex]
                        const isDifferent = yourValue !== expectedValue

                        return (
                          <TableCell
                            key={colIndex}
                            className={cn(
                              "px-3 py-2 text-center",
                              isDifferent && "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400",
                            )}
                          >
                            {yourValue !== undefined && yourValue !== null ? String(yourValue) : "NULL"}
                          </TableCell>
                        )
                      })}
                      {hasManyColumns && !showAllHeaders && (
                        <TableCell className="px-3 py-2 text-center">...</TableCell>
                      )}
                    </TableRow>

                    {/* Expected result row */}
                    <TableRow className="border-b border-slate-200 dark:border-slate-700">
                      <TableCell className="border-r border-slate-200 font-medium dark:border-slate-700">
                        Expected
                      </TableCell>
                      {result.headers.slice(0, columnsToShow).map((_: any, colIndex: number) => {
                        const yourValue = result.result[rowIndex]?.[colIndex]
                        const expectedValue = result.expectedResult[rowIndex]?.[colIndex]
                        const isDifferent = yourValue !== expectedValue

                        return (
                          <TableCell
                            key={colIndex}
                            className={cn(
                              "px-3 py-2 text-center",
                              isDifferent && "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400",
                            )}
                          >
                            {expectedValue !== undefined && expectedValue !== null ? String(expectedValue) : "NULL"}
                          </TableCell>
                        )
                      })}
                      {hasManyColumns && !showAllHeaders && (
                        <TableCell className="px-3 py-2 text-center">...</TableCell>
                      )}
                    </TableRow>
                  </React.Fragment>
                ))}

                {hasManyRows && !showAllRows && (
                  <TableRow>
                    <TableCell
                      colSpan={columnsToShow + 3}
                      className="border-slate-200 py-2 text-center text-sm text-muted-foreground dark:border-slate-700"
                    >
                      ... {maxRows - rowsToShow} more rows
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {hasManyRows && (
            <div className="mt-2 flex justify-center">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAllRows(!showAllRows)}
                className="flex items-center gap-1 text-xs"
              >
                {showAllRows ? (
                  <>
                    <ChevronUp className="h-3 w-3" />
                    Show Less Rows
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3 w-3" />
                    Show All Rows ({maxRows})
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}



