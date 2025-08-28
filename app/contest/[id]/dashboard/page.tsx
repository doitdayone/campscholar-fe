"use client"
import { Skeleton } from "@/components/core/common/skeleton";
import ContestDashboard from "@/components/modules/ContestDashboardModule";
import { Suspense } from "react";
import { useParams } from "next/navigation";

export default function Home() {
  const params = useParams();
  const contestId = Array.isArray(params.id) ? params.id[0] : params.id; 

  if (!contestId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg text-muted-foreground">Invalid contest ID</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-background via-background/95 to-background/90">
      <Suspense fallback={<DashboardSkeleton />}>
        <ContestDashboard contestId={contestId} />
      </Suspense>
    </main>
  );
}

function DashboardSkeleton() {
  return (
    <div className="container mx-auto p-4 space-y-8">
      <Skeleton className="h-12 w-3/4 max-w-xl" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
      </div>
      <Skeleton className="h-[500px] w-full" />
    </div>
  );
}
