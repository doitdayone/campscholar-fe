"use client";
import { ArrowRightIcon } from "@radix-ui/react-icons";

import { EnhancedButton } from "@/components/core/common/enhanced-button";
import { cn } from "@/utils/cn";
import { useRouter } from "next/navigation";

export default function HeroButtons() {
  const router = useRouter();

  const handleClick = () => {
    router.push("/practice");
  };

  return (
    <>
      <div className="flex flex-col items-center justify-center gap-1">
        <EnhancedButton
          Icon={ArrowRightIcon}
          className={cn("w-full text-lg font-semibold md:w-4/6")}
          iconPlacement="right"
          size={"lg"}
          variant="expandIcon"
          onClick={handleClick}
        >
          Get Started
        </EnhancedButton>
      </div>
    </>
  );
}
