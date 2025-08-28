"use client";
import Back from "@/components/core/common/back";
import { Separator } from "@/components/core/common/separator";
import { useRouter } from "next/navigation";

function CreateContestLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  return (
    <>
      <div className="hidden w-full max-w-7xl space-y-6 px-10 py-10 md:block">
        <Back text="Back to previous screen" />
        <div className="space-y-0.5">
          <h2 className="text-2xl font-bold tracking-tight">Create Contest</h2>
          <p className="text-muted-foreground">
            Fill out the fields below to add a new contest to the platform.
          </p>
        </div>
        <Separator className="my-6" />
        <div className="flex flex-col space-y-8 lg:flex-row lg:space-x-12 lg:space-y-0">
          <div className="w-full flex-1">{children}</div>
        </div>
      </div>
    </>
  );
}

export default CreateContestLayout;
