"use client"

import { Suspense } from "react"
import CreateProblemStepper from "./create-problem-stepper"
import { Loader2 } from "lucide-react"

export default function CreateProblemPage() {
  return (
    <div className="container py-8 mx-auto">
      <Suspense
        fallback={
          <div className="flex justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        }
      >
        <CreateProblemStepper />
      </Suspense>
    </div>
  )
}

