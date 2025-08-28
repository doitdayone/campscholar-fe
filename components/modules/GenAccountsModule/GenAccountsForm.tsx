"use client";

import React, { useState } from "react";
import { toast } from "sonner";

import { useCreateUsersFromExcelMutation } from "@/store/queries/admin";
import { Button } from "@/components/core/common/button";
import { Input } from "@/components/core/common/input";

export function GenAccountsForm() {
  const [file, setFile] = useState<File | null>(null);
  const [downloadData, setDownloadData] = useState<{
    blob: Blob;
    fileName: string;
  } | null>(null);
  const [createUsersFromExcel, { isLoading }] =
    useCreateUsersFromExcelMutation();

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = event.target.files?.[0] || null;
    setFile(uploadedFile);
  };

  const handleGenerate = async () => {
    if (!file) {
      toast.error("Please upload a file before submitting.");
      return;
    }

    try {
      const result = await createUsersFromExcel(file).unwrap();
      const { fileContents, contentType, fileDownloadName } = result.result;
      console.log("fileContents:", fileContents?.slice(0, 100)); // In ra đoạn base64 đầu
      console.log("contentType:", contentType);
      console.log("fileDownloadName:", fileDownloadName);

      if (!fileContents) {
        toast.error("No file content received.");
        return;
      }

      const blob = await (
        await fetch(`data:${contentType};base64,${fileContents}`)
      ).blob();

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileDownloadName || "generated.xlsx";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success("File downloaded successfully!");
    } catch (error) {
      console.error("Download error:", error);
      toast.error("An error occurred while generating the file.");
    }
  };

  return (
    <div>
      <Input
        accept=".xlsx"
        className="mb-4"
        type="file"
        onChange={handleFileUpload}
      />

      <Button
        className="mr-2 bg-osu text-white hover:bg-osubrown dark:bg-osu dark:hover:bg-osubrown"
        disabled={isLoading}
        onClick={handleGenerate}
      >
        {isLoading ? "Processing..." : "Generate Accounts"}
      </Button>
    </div>
  );
}
