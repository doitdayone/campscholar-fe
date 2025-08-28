"use client";

import Back from "@/components/core/common/back";
import { Separator } from "@/components/core/common/separator";
import { Toaster } from "@/components/core/common/toaster";
import CreateProblemForm from "@/components/modules/CreateProblemModule";
import { useRouter } from "next/navigation";

function Form() {
  const router = useRouter();
  return (
    <>
      <div className="hidden w-full space-y-6 px-10 py-10 md:block">
        <Back />
        <div className="space-y-0.5">
          <h2 className="text-2xl font-bold tracking-tight">Create Problem</h2>
          <p className="text-muted-foreground">
            Fill out the fields below to add a new problem to the platform.
          </p>
        </div>
        <Separator className="my-6" />
        <div className="flex flex-col space-y-8 lg:flex-row lg:space-x-12 lg:space-y-0">
          <div className="flex-1">
            <div className="space-y-6">
              <div className="">
                <CreateProblemForm />
              </div>

              <Toaster />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Form;
