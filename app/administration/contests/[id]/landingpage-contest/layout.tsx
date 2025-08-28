"use client";

import Back from "@/components/core/common/back";
import { Separator } from "@/components/core/common/separator";
import { useRouter } from "next/navigation";

function ManageContestLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  return (
    <div className="w-full max-w-7xl px-10 py-10">
      <Back />
      <h2 className="text-2xl font-bold tracking-tight">Manage Contest</h2>
      <Separator className="my-6" />
      <div>{children}</div>
    </div>
  );
}

export default ManageContestLayout;
