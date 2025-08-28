import { Language } from "./submitsion";

export const supportCodeLanguage: Language[] = [
  {
    id: "0",
    name: "python",
    extension: ".py",
    version: "3.9",
  },
  {
    id: "1",
    name: "javascript",
    extension: ".js",
    version: "17",
  },
  {
    id: "2",
    name: "cpp",
    extension: ".cpp",
    version: "14",
  },
  {
    id: "3",
    name: "c",
    extension: ".c",
    version: "99",
  },
  {
    id: "4",
    name: "java",
    extension: ".java",
    version: "15",
  },
  {
    id: "5",
    name: "csharp",
    extension: ".cs",
    version: "9.0",
  },
];

export const supportSQLLanguage: Language[] = [
  {
    id: "7",
    name: "MSSQL",
    extension: ".sql",
    version: "2019",
  },
];

export type ProblemType = "PROGRAMMING_LANGUAGE" | "SQL";
