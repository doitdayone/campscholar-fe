"use client";
import { Button } from "@/components/core/common/button";
import { DialogFooter } from "@/components/core/common/dialog";
import { CheckCircle, XCircle } from "lucide-react";

interface RegistrationFormProps {
  onComplete: () => void;
  onClose: () => void;
}

export default function RegistrationForm({
  onComplete,
  onClose,
}: RegistrationFormProps) {
  return (
    <div className="space-y-6 p-6 text-center">
      {/* Câu hỏi xác nhận */}
      <p className="text-lg font-semibold">
        Are you sure you want to register?
      </p>

      {/* Nút xác nhận và hủy */}
      <DialogFooter className="flex justify-center gap-4">
        <Button
          onClick={onComplete}
          className="flex flex-1 items-center justify-center gap-2 px-6 py-2"
        >
          <CheckCircle className="h-5 w-5" />
          Confirm Registration
        </Button>
        <Button
          variant="outline"
          onClick={onClose}
          className="flex flex-1 items-center justify-center gap-2 px-6 py-2"
        >
          <XCircle className="h-5 w-5" />
          Cancel
        </Button>
      </DialogFooter>
    </div>
  );
}
