import { CheckCircle, ChevronDown, ChevronUp, XCircle } from "lucide-react"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../../table"
import { cn } from "@/utils/cn"
import { SQLComparisonView } from "./sql-comparison-view"
import { useState } from "react"
import { Button } from "../../button"

interface SQLSubmissionDetailsProps {
  submissionData: any | null
  errorMessage: string
}

// Number of rows to show initially
const INITIAL_ROWS_TO_SHOW = 5

export function SQLSubmissionDetails({ submissionData, errorMessage }: SQLSubmissionDetailsProps) {
  const [showAllYourRows, setShowAllYourRows] = useState(false)
  const [showAllExpectedRows, setShowAllExpectedRows] = useState(false)

  if (errorMessage) {
    return (
      <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
        <h3 className="mb-2 text-sm font-bold text-red-700 dark:text-red-400">Error</h3>
        <pre className="whitespace-pre-wrap text-sm text-red-700 dark:text-red-400">{errorMessage}</pre>
      </div>
    )
  }

  if (!submissionData || !submissionData.result) {
    return null
  }

  const result = submissionData.result

  // Check if headers and results exist
  const hasResults = result.headers && result.headers.length > 0 && result.result && result.result.length > 0
  const hasExpectedResults =
    result.expectedHeaders &&
    result.expectedHeaders.length > 0 &&
    result.expectedResult &&
    result.expectedResult.length > 0

  // Check if results match
  const resultsMatch = JSON.stringify(result.result) === JSON.stringify(result.expectedResult)
  const headersMatch = JSON.stringify(result.headers) === JSON.stringify(result.expectedHeaders)
  const perfectMatch = resultsMatch && headersMatch

  // Determine if we have many rows
  const hasManyYourRows = hasResults && result.result.length > INITIAL_ROWS_TO_SHOW
  const hasManyExpectedRows = hasExpectedResults && result.expectedResult.length > INITIAL_ROWS_TO_SHOW

  // Rows to display based on view state
  const yourRowsToShow = showAllYourRows ? result.result.length : Math.min(INITIAL_ROWS_TO_SHOW, result.result.length)
  const expectedRowsToShow = showAllExpectedRows
    ? result.expectedResult.length
    : Math.min(INITIAL_ROWS_TO_SHOW, result.expectedResult.length)

  return (
    <div className="w-full space-y-6">
      <div className="rounded-md border p-4 transition-colors">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold">SQL Query Results</h3>
          <div
            className={cn(
              "flex items-center gap-2 rounded-full px-3 py-1",
              result.correct
                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
            )}
          >
            {result.correct ? (
              <>
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm font-medium">Correct</span>
              </>
            ) : (
              <>
                <XCircle className="h-4 w-4" />
                <span className="text-sm font-medium">Incorrect</span>
              </>
            )}
          </div>
        </div>

        {/* Side-by-side comparison for easier visual comparison */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Your Result */}
          <div>
            <h4 className="mb-2 text-sm font-bold text-slate-700 dark:text-slate-300">Your Result</h4>
            <div className="overflow-x-auto rounded-md border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50">
              {hasResults ? (
                <Table>
                  <TableHeader>
                    <TableRow className="border-b border-slate-200 dark:border-slate-700">
                      {result.headers.map((header: string, index: number) => (
                        <TableHead
                          key={index}
                          className="px-3 py-2 text-left text-sm font-medium text-slate-700 dark:text-slate-300"
                        >
                          {header}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                  {result.result.slice(0, yourRowsToShow).map((row: any[], rowIndex: number) => (
                      <TableRow key={rowIndex} className="border-b border-slate-200 dark:border-slate-700">
                        {row.map((cell, cellIndex) => (
                          <TableCell key={cellIndex} className="px-3 py-2 text-sm text-slate-700 dark:text-slate-300">
                            {(cell === null || cell === undefined || (typeof cell === 'object' && Object.keys(cell).length === 0))
                              ? "NULL"
                              : String(cell)}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                    {hasManyYourRows && !showAllYourRows && (
                      <TableRow>
                        <TableCell
                          colSpan={result.headers.length}
                          className="border-slate-200 py-2 text-center text-sm text-muted-foreground dark:border-slate-700"
                        >
                          ... {result.result.length - yourRowsToShow} more rows
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              ) : (
                <div className="py-4 text-center text-sm text-slate-500">No results returned</div>
              )}
            </div>

            {hasManyYourRows && (
              <div className="mt-2 flex justify-center">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAllYourRows(!showAllYourRows)}
                  className="flex items-center gap-1 text-xs"
                >
                  {showAllYourRows ? (
                    <>
                      <ChevronUp className="h-3 w-3" />
                      Show Less
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-3 w-3" />
                      Show All ({result.result.length} rows)
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>

          {/* Expected Result */}
          <div>
            <h4 className="mb-2 text-sm font-bold text-slate-700 dark:text-slate-300">Expected Result</h4>
            <div className="overflow-x-auto rounded-md border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50">
              {hasExpectedResults ? (
                <Table>
                  <TableHeader>
                    <TableRow className="border-b border-slate-200 dark:border-slate-700">
                      {result.expectedHeaders.map((header: string, index: number) => (
                        <TableHead
                          key={index}
                          className="px-3 py-2 text-left text-sm font-medium text-slate-700 dark:text-slate-300"
                        >
                          {header}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {result.expectedResult.slice(0, expectedRowsToShow).map((row: any[], rowIndex: number) => (
                      <TableRow key={rowIndex} className="border-b border-slate-200 dark:border-slate-700">
                        {row.map((cell, cellIndex) => (
                          <TableCell key={cellIndex} className="px-3 py-2 text-sm text-slate-700 dark:text-slate-300">
                            {cell !== null && cell !== undefined ? String(cell) : "NULL"}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}

                    {hasManyExpectedRows && !showAllExpectedRows && (
                      <TableRow>
                        <TableCell
                          colSpan={result.expectedHeaders.length}
                          className="border-slate-200 py-2 text-center text-sm text-muted-foreground dark:border-slate-700"
                        >
                          ... {result.expectedResult.length - expectedRowsToShow} more rows
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              ) : (
                <div className="py-4 text-center text-sm text-slate-500">No expected results</div>
              )}
            </div>

            {hasManyExpectedRows && (
              <div className="mt-2 flex justify-center">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAllExpectedRows(!showAllExpectedRows)}
                  className="flex items-center gap-1 text-xs"
                >
                  {showAllExpectedRows ? (
                    <>
                      <ChevronUp className="h-3 w-3" />
                      Show Less
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-3 w-3" />
                      Show All ({result.expectedResult.length} rows)
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
            <h3 className="mb-1 text-xs font-medium text-slate-500 dark:text-slate-400">Execution Time</h3>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {result.runtime !== undefined && result.runtime >= 0
                ? `${result.runtime} ms`
                : "N/A"}
            </p>
          </div>
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
            <h3 className="mb-1 text-xs font-medium text-slate-500 dark:text-slate-400">Memory Usage</h3>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {result.totalMemoryUsageInMB !== undefined ? `${result.totalMemoryUsageInMB} MB` : "N/A"}
            </p>
          </div>
        </div>

        {/* Submission Count */}
        {result.submissionCount !== undefined && (
          <div className="mt-2 text-right text-xs text-slate-500 dark:text-slate-400">
            Submission #{result.submissionCount}
          </div>
        )}
      </div>

      {/* Show detailed comparison only if there are differences */}
      {!perfectMatch && <SQLComparisonView result={result} />}
    </div>
  )
}



