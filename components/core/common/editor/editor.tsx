"use client";
import { useEffect, useMemo, useState } from "react";

import MarkdownRenderer from "../markdown-renderer";

import EditorComponent from "./editor-layout";
import { EditorThemeProvider } from "./editor-theme";

import { BUCKET_TYPE } from "@/settings/bucketType";
import { useDownloadFileQuery } from "@/store/queries/minioStorage";
import { Category, Language, Problem } from "@/types/submitsion";
import EditorSQLComponent from "./editor-sql-layout";

interface EditorProps {
  details: Problem;
  testCases: Problem["test_cases"];
  tags: Category[];
  languages: Language[];
  problemType: "SQL" | "PROGRAMMING_LANGUAGE";
}

export function Editor({
  details,
  testCases,
  tags,
  languages,
  problemType,
}: EditorProps) {
  const [markdownString, setMarkdownString] = useState<string>("");

  const { data, error, isLoading } = useDownloadFileQuery({
    bucketName: BUCKET_TYPE.PROBLEMS,
    objectName: details.problemFileName || details.id + ".md",
  });
  useEffect(() => {
    const fetchFile = async () => {
      try {
        if (data && data.type?.includes("text")) {
          const text = await data.text();
          setMarkdownString(text);
        }
      } catch (err) {
        console.error("Failed to fetch and convert file:", err);
      }
    };
    if (data) {
      fetchFile();
    }
  }, [data]);

  const tagNames = useMemo(() => tags.map((tag) => tag.name), [tags]);
  return (
    <EditorThemeProvider>
      <>
        {problemType === "PROGRAMMING_LANGUAGE" ? (
          <EditorComponent
            details={details}
            languages={languages}
            slot={<MarkdownRenderer content={markdownString} />}
            tags={tagNames}
            testCases={testCases}
          />
        ) : (
          <EditorSQLComponent
            details={details}
            languages={languages}
            slot={<MarkdownRenderer content={markdownString} />}
            tags={tagNames}
            testCases={testCases}
          />
        )}
      </>
    </EditorThemeProvider>
  );
}
