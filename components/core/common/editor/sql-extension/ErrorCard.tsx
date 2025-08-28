import { cn } from "@/utils/cn"

interface ErrorDisplayProps {
  errorMessage: string
}

export function ErrorDisplay({ errorMessage }: ErrorDisplayProps) {
  if (!errorMessage) return null

  return (
    <div className={cn("w-full rounded-md border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20")}>
      <h3 className="mb-2 text-sm font-bold text-red-700 dark:text-red-400">Error</h3>
      <pre className="whitespace-pre-wrap text-sm text-red-700 dark:text-red-400">{errorMessage}</pre>
    </div>
  )
}

