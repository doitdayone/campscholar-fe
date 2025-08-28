"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "./button";

const Back = ({
  text,
  onClick,
}: {
  text?: string | null;
  onClick?: () => void | undefined;
}) => {
  const router = useRouter();
  return (
    <Button
      variant="outline"
      size="sm"
      className="mb-2 w-fit"
      onClick={() => {
        if (onClick) {
          onClick();
        } else {
          router.back();
        }
      }}
    >
      <ArrowLeft className="mr-2 h-4 w-4" />
      {text ? text : "Back"}
    </Button>
  );
};

export default Back;
