"use client";

import Editor, { Monaco } from "@monaco-editor/react";
import { editor } from "monaco-editor";
import { useContext, useMemo, useRef, useState } from "react";
import { ReloadIcon } from "@radix-ui/react-icons";

import { Button } from "../button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../tooltip";

import { EditorLanguageSelect } from "./editor-language-select";
import { EditorThemeSelector } from "./editor-theme-select";
import { ThemeContext } from "./editor-theme";

import { Language } from "@/types/submitsion";
import { defaultEditorOptions } from "@/helpers/data/constant";
import { convertToMonacoLanguageName } from "@/utils/convertCPLanguage";
import { getParsedCode } from "../problem/dslParse";

export default function CodeEditor({
  languages,
  themes,
  problemId,
  setSubmissionId,
  code,
  setCode,
  submissionLoading,
  error,
  submissionId,
  handleSubmitCode,
  handleFinalSubmitCode,
  codeTemplate,
}: {
  languages: Language[];
  themes: any;
  problemId: string;
  setSubmissionId: (submissionId: number) => void;
  code: string;
  setCode: (code: string) => void;
  submissionLoading: boolean;
  error: string | null;
  submissionId: number | null;
  handleSubmitCode: (language: string, problemId: string) => Promise<void>;
  handleFinalSubmitCode: (language: string, problemId: string) => Promise<void>;
  codeTemplate: string;
}) {
  //   const [code, setCode] = useState<string>(templates["TypeScript"]);
  const { theme, setTheme } = useContext(ThemeContext);
  const [currentLanguage, setCurrentLanguage] = useState<Language>(
    languages?.[0],
  );

  // Need to wait to do this - it updates parent component otherwise causing a crash
  // setCode(templates[normalizeLanguageKey(languages[0].name)]);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingLanguage, setPendingLanguage] = useState<Language | null>(null);

  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);

  const getEditorValue = () => {
    return editorRef.current?.getValue();
  };

  const handleEditorDidMount = (
    editor: editor.IStandaloneCodeEditor,
    monaco: Monaco,
  ) => {
    editor.focus();

    // add support for process
    monaco.languages.typescript.javascriptDefaults.setEagerModelSync(true);
    monaco.languages.typescript.typescriptDefaults.addExtraLib(
      `declare var process: NodeJS.Process;`,
    );
    monaco.languages.typescript.typescriptDefaults.addExtraLib(
      "node:readline/promises",
    );
    monaco.languages.typescript.typescriptDefaults.addExtraLib(
      "node_modules/@types/node/index.d.ts",
    );
  };

  const handleLanguageSelect = (language: Language) => {
    const newTemplate = getParsedCode(codeTemplate, language.name);

    const currentTemplate = getParsedCode(
      codeTemplate,
      currentLanguage?.name || "",
    )
      .replace(/\s/g, "")
      .trim();
    const currentCodeStripped = code.replace(/\s/g, "").trim();

    if (currentCodeStripped !== currentTemplate) {
      setPendingLanguage(language); // ✅ Lưu ngôn ngữ muốn đổi
      setShowConfirmModal(true); // ✅ Mở modal
      return;
    }

    // ✅ Nếu chưa chỉnh sửa, đổi ngôn ngữ ngay
    setCode(newTemplate);
    setCurrentLanguage(language);
  };

  const editorOptions = useMemo(
    () => ({
      ...defaultEditorOptions,
    }),
    [],
  );

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    await handleSubmitCode(currentLanguage?.id, problemId);
  };

  const handleSubmitFinal = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    await handleFinalSubmitCode(currentLanguage?.id, problemId);
  };
  return (
    <div className="h-full min-w-full">
      <div className="flex justify-between">
        <div className="my-2 justify-start px-2">
          <EditorLanguageSelect
            defaultLanguage={currentLanguage}
            languages={languages}
            onLanguageSelect={handleLanguageSelect}
          />
        </div>
        <div className="my-2 flex justify-center gap-2 px-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  className="w-full"
                  disabled={submissionLoading}
                  variant={error ? "destructive" : "ghost"}
                  onClick={handleSubmit}
                >
                  {submissionLoading ? (
                    <div className="flex items-center justify-center gap-2">
                      <ReloadIcon className="h-6 w-6 animate-spin" />
                      <p>Loading...</p>
                    </div>
                  ) : (
                    <>
                      <>Run Code</>
                    </>
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Click to execute the code with only 3 testcase</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  className="w-full"
                  disabled={submissionLoading}
                  variant={error ? "destructive" : "ghost"}
                  onClick={handleSubmitFinal}
                >
                  {submissionLoading ? (
                    <div className="flex items-center justify-center gap-2">
                      <ReloadIcon className="h-6 w-6 animate-spin" />
                      <p>Loading...</p>
                    </div>
                  ) : (
                    <>Submit Code</>
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Click to execute the code with only fully testcase</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <div className="my-2 justify-end px-2">
          <EditorThemeSelector themes={themes} />
        </div>
      </div>
      <Editor
        className="min-h-screen w-[100%] overflow-y-scroll"
        defaultLanguage={currentLanguage?.name}
        language={convertToMonacoLanguageName(currentLanguage)}
        loading={
          <ReloadIcon className="h-6 w-6 animate-spin text-orange-700" />
        }
        options={editorOptions}
        theme={theme?.name}
        value={code}
        onChange={(value) => {
          // @ts-ignore
          setCode(value);
        }}
        onMount={handleEditorDidMount}
      />

      {/* ✅ Thêm modal cảnh báo đổi ngôn ngữ */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
          <div className="w-[400px] rounded-lg bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-gray-900">
              Confirm Language Change
            </h2>
            <p className="mt-2 text-gray-700">
              You have modified the code! If you switch languages, your changes
              will be lost. Are you sure you want to continue?
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                className="rounded-md bg-gray-300 px-4 py-2 text-gray-800 transition hover:bg-gray-400"
                onClick={() => setShowConfirmModal(false)}
              >
                Cancel
              </button>
              <button
                className="rounded-md bg-red-600 px-4 py-2 text-white transition hover:bg-red-700"
                onClick={() => {
                  if (pendingLanguage) {
                    setCode(getParsedCode(codeTemplate, pendingLanguage.name));
                    setCurrentLanguage(pendingLanguage);
                  }
                  setShowConfirmModal(false);
                }}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
