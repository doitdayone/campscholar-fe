import { CheckCircle, XCircle } from "lucide-react"
import { cn } from "@/utils/cn"

interface SQLSubmissionStateProps {
  submission: {
    success?: boolean
    correct?: boolean
    headers?: string[]
    expectedHeaders?: string[]
    result?: any[][]
    expectedResult?: any[][]
    execution_time?: number
    memory_usage?: number
    error?: string | null
  }
}

export function SQLSubmissionState({ submission }: SQLSubmissionStateProps) {
  if (!submission) {
    return <div>No submission data available</div>
  }

  const isCorrect = submission.correct
  const headersMatch = JSON.stringify(submission.headers) === JSON.stringify(submission.expectedHeaders)
  const rowsMatch = JSON.stringify(submission.result) === JSON.stringify(submission.expectedResult)

  return (
    <div className="flex items-center gap-2">
      <div
        className={cn(
          "flex h-8 w-8 items-center justify-center rounded-full",
          isCorrect
            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
            : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
        )}
      >
        {isCorrect ? <CheckCircle className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
      </div>
      <div className="flex flex-col">
        <span
          className={cn(
            "font-semibold",
            isCorrect ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400",
          )}
        >
          {isCorrect ? "Correct Answer" : "Incorrect Answer"}
        </span>
        {!isCorrect && (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {!headersMatch
              ? "Headers don't match expected output"
              : !rowsMatch
                ? "Results don't match expected output"
                : "Query result is incorrect"}
          </span>
        )}
      </div>
    </div>
  )
}

