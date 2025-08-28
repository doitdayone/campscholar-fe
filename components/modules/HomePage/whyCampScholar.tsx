"use client";

import { Editor } from "@monaco-editor/react";
import {
  IconBoxAlignTopLeft,
  IconClipboardCopy,
  IconFileBroken,
} from "@tabler/icons-react";
import { useTheme } from "next-themes";

import { BentoGrid, BentoGridItem } from "@/components/core/common/bento-grid";
import { Button } from "@/components/core/common/button";
import { Card } from "@/components/core/common/card";
import type { SubmissionMock } from "@/types/submitsion";
import { cn } from "@/utils/cn";
import { Clock, Lock, Users } from "lucide-react";
import { useEffect, useState } from "react";

export function WhyCampScholar() {
  return (
    <section className="bg-background py-20" id="features">
      <h1 className="mx-auto w-full max-w-3xl px-6 text-center font-sans text-2xl font-medium md:text-4xl">
        Why Choose{" "}
        <span className="bg-gradient-to-r from-osu to-osu bg-clip-text font-serif font-semibold italic text-transparent">
          CampScholar
        </span>
        ?
      </h1>
      <p className="mt-4 text-center text-lg text-gray-600">
        CampScholar is designed to empower FPT University students and
        instructors by providing a comprehensive platform for programming
        contests, practice, and collaboration.
      </p>

      <div className="my-12 flex h-full w-full flex-col items-center justify-center p-3">
        <BentoGrid className="mx-auto max-w-6xl">
          {items.map((item, i) => (
            <BentoGridItem
              key={i}
              className={i === 0 || i === 3 ? "col-span-2" : ""}
              description={item.description}
              header={item.header}
              icon={item.icon}
              title={item.title}
            />
          ))}
        </BentoGrid>
      </div>
    </section>
  );
}

const mergeSort = `function merge(left: number[], right: number[]): number[] {
    const result = [];
    let leftIndex = 0;
    let rightIndex = 0;
    while (leftIndex < left.length && rightIndex < right.length) {
        if (left[leftIndex] < right[rightIndex]) {
        result.push(left[leftIndex]);
        leftIndex++;
        } else {
        result.push(right[rightIndex]);
        rightIndex++;
        }
    }
    return result.concat(left.slice(leftIndex)).concat(right.slice(rightIndex));
}

function mergeSort(arr: number[]): number[] {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  return merge(left, right);
}

function main() {
  const input = [3, 5, 1, 4, 2];
  const sorted = mergeSort(input);
  console.log(sorted);
}`;

interface DummyCodeEditorProps {
  mock?: boolean;
  sourceCode?: string;
  language?: string;
}

export const DummyCodeEditor = ({
  mock,
  sourceCode,
  language,
}: DummyCodeEditorProps) => {
  const { resolvedTheme } = useTheme();
  return (
    <Card className={cn("flex flex-col items-center p-2")}>
      <Editor
        className={cn(
          { "pointer-events-none select-none rounded shadow-none": mock },
          "h-full w-full",
        )}
        defaultLanguage={language ?? "typescript"}
        defaultValue={mock ? mergeSort : sourceCode}
        height={mock ? "485px" : "370px"}
        options={{
          lineNumbers: "on",
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
        }}
        theme={resolvedTheme === "dark" ? "vs-dark" : "vs-light"}
        width={"100%"}
      />
    </Card>
  );
};

function CodingContestComponent() {
  const [timeRemaining, setTimeRemaining] = useState({
    hours: 5,
    minutes: 32,
    seconds: 6,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        clearInterval(timer);
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (value: number) => {
    return value < 10 ? `0${value}` : value;
  };

  return (
    <div className="bg-black p-4 text-gray-200 md:p-6">
      <header className="mb-6 flex flex-col items-start justify-between md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-white">FPT coding</h1>
            <div className="flex items-center rounded-md bg-orange-500 px-3 py-1 text-white">
              <Clock className="mr-1 h-4 w-4" />
              IN PROGRESS
            </div>
          </div>
          <p className="mt-1 text-gray-400">
            Organized by FPT Admin • 1 Problem
          </p>
        </div>

        <div className="mt-4 flex gap-3 md:mt-0">
          <Button
            variant="outline"
            className="border-amber-700 bg-amber-900/50 text-amber-400 hover:bg-amber-900"
          >
            <Users className="mr-2 h-4 w-4" />
            Participant View
          </Button>
        </div>
      </header>

      <div className="mb-6 h-1 rounded-full bg-gradient-to-r from-orange-600 to-orange-400"></div>

      <main className="mb-6">
        <div className="mb-6 rounded-lg bg-gray-900 p-6">
          <div className="mb-4 flex items-center gap-2">
            <Lock className="h-6 w-6 text-orange-500" />
            <h2 className="text-xl font-semibold text-white">Start Exam</h2>
          </div>

          <p className="mb-6 text-gray-300">
            You are registered for this contest. Start the exam when you're
            ready.
          </p>

          <div className="mb-6 flex items-start gap-2 rounded-lg bg-amber-950/30 p-4 text-amber-400">
            <div className="mt-1">⚠️</div>
            <p>
              Once you start the exam, you will enter a secure mode where you
              cannot exit until you complete the exam.
            </p>
          </div>

          <div className="flex items-center justify-end">
            <Button className="ml-auto bg-orange-500 text-white hover:bg-orange-600">
              Start Exam
            </Button>
          </div>
        </div>
      </main>

      <footer className="rounded-lg border border-gray-800 bg-gray-900/50 p-6">
        <div className="mb-4 flex flex-col items-start justify-between md:flex-row md:items-center">
          <div>
            <h3 className="text-xl font-semibold text-white">
              Contest Ending In
            </h3>
            <p className="text-gray-400">Stay focused and solve problems!</p>
          </div>

          <div className="mt-2 font-mono text-4xl text-green-400 md:mt-0">
            {timeRemaining.hours}:{formatTime(timeRemaining.minutes)}:
            {formatTime(timeRemaining.seconds)}
          </div>
        </div>

        <div className="h-2 w-full rounded-full bg-gray-800">
          <div
            className="h-2 rounded-full bg-green-500"
            style={{ width: "80%" }}
          ></div>
        </div>
      </footer>
    </div>
  );
}

const ContestSection = () => {
  return (
    <>
      <Card className={cn("flex flex-col items-center")}>
        <CodingContestComponent />
      </Card>
    </>
  );
};

interface ThemeItem {
  name: string;
  selected?: boolean;
}

const ThemeSelector = () => {
  const [themes, setThemes] = useState<ThemeItem[]>([
    { name: "active4d", selected: true },
    { name: "all-hallows-eve" },
    { name: "amy" },
    { name: "birds-of-paradise" },
    { name: "blackboard" },
    { name: "brilliance-black" },
    { name: "brilliance-dull" },
    { name: "chrome-devtools" },
    { name: "clouds-midnight" },
    { name: "clouds" },
    { name: "cobalt" },
    { name: "cobalt2" },
    { name: "dawn" },
    { name: "dracula" },
    { name: "dreamweaver" },
    { name: "eiffel" },
    { name: "espresso-libre" },
    { name: "github-dark" },
    { name: "github-light" },
    { name: "github" },
    { name: "idle" },
    { name: "katzenmilch" },
    { name: "kuroir-theme" },
    { name: "lazy" },
    { name: "magicwb--amiga-" },
    { name: "merbivore-soft" },
    { name: "merbivore" },
    { name: "monokai-bright" },
    { name: "monokai" },
    { name: "night-owl" },
    { name: "nord" },
    { name: "oceanic-next" },
    { name: "pastels-on-dark" },
    { name: "slush-and-poppies" },
    { name: "solarized-dark" },
    { name: "solarized-light" },
    { name: "spacecadet" },
    { name: "sunburst" },
    { name: "textmate--mac-classic-" },
    { name: "tomorrow-night-blue" },
    { name: "tomorrow-night-bright" },
    { name: "tomorrow-night-eighties" },
    { name: "tomorrow-night" },
    { name: "tomorrow" },
    { name: "twilight" },
    { name: "upstream-sunburst" },
    { name: "vibrant-ink" },
    { name: "xcode-default" },
    { name: "zenburnesque" },
    { name: "iplastic" },
    { name: "idlefingers" },
    { name: "krtheme" },
    { name: "monoindustrial" },
  ]);

  const selectLanguage = (index: number) => {
    setThemes(
      themes.map((theme, i) => ({
        ...theme,
        selected: i === index,
      })),
    );
  };

  return (
    <Card className="flex flex-col items-center overflow-hidden border-none bg-[#1e1e1e] p-0 font-mono text-gray-300">
      <div className="max-h-[600px] w-full overflow-y-auto">
        {themes.map((theme, index) => (
          <div
            key={theme.name}
            className={cn(
              "flex cursor-pointer items-center justify-between px-4 py-2 transition-colors hover:bg-[#2a2a2a]",
              theme.selected && "bg-[#2a2a2a]",
            )}
            onClick={() => selectLanguage(index)}
          >
            <span
              className={cn(
                "text-sm",
                theme.selected && "font-medium text-white",
              )}
            >
              {theme.name}
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
};

export const mockSubmissions: any[] = [
  {
    id: "1",
    problem: { title: "First Bad Version" },
    language: { name: "JavaScript" },
    submit_time: "2024-11-29 14:00:00",
    status: "ACCEPTED",
  },
  {
    id: "2",
    problem: { title: "Cherry Pickup II" },
    language: { name: "C" },
    submit_time: "2024-11-29 15:30:00",
    status: "WRONG_ANSWER",
  },
  {
    id: "3",
    problem: { title: "Xen Tree" },
    language: { name: "CSharp" },
    submit_time: "2024-11-29 16:45:00",
    status: "ACCEPTED",
  },
  {
    id: "4",
    problem: { title: "Intersection of Two Arrays" },
    language: { name: "Java" },
    submit_time: "2024-11-29 17:10:00",
    status: "ACCEPTED",
  },
];

const SubmissionItem = ({ submission }: { submission: any }) => {
  const isAccepted = submission.status === "ACCEPTED";

  return (
    <div className="flex items-center justify-between rounded-md border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-800">
      <div className="flex items-center gap-2">
        <div
          className={cn(
            "h-2 w-2 rounded-full",
            isAccepted ? "bg-green-500" : "bg-red-500",
          )}
        ></div>
        <span className="font-mono text-xs">{submission.language.name}</span>
      </div>
      <div className="text-xs text-gray-500">4 months ago</div>
      <div
        className={cn(
          "rounded-md px-2 py-1 text-xs",
          isAccepted
            ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
            : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
        )}
      >
        {isAccepted ? "ACCEPTED" : "WRONG_ANSWER"}
      </div>
    </div>
  );
};

const ThreeSubmissionsCard = () => {
  return (
    <div className="grid grid-cols-1 gap-2">
      {mockSubmissions.map((submission: SubmissionMock) => (
        <SubmissionItem key={submission.id} submission={submission} />
      ))}
    </div>
  );
};

export const items = [
  {
    title: "Code Editor",
    description:
      "Built on top of Monaco Editor, CampScholar provides a powerful code editor with syntax highlighting, code completion, for all of our supported programming languages on the platform.",
    header: <DummyCodeEditor mock />,
    icon: <IconClipboardCopy className="h-4 w-4 text-neutral-500" />,
  },
  {
    title: "Track Your Submissions",
    description:
      "View your recent submissions and track your progress with our submission history.",
    header: <ThreeSubmissionsCard />,
    icon: <IconBoxAlignTopLeft className="h-4 w-4 text-neutral-500" />,
  },
  {
    title: "Customizable",
    description:
      "Want to change the code editor theme? Maybe, use vim key bindings? No problem!",
    header: <ThemeSelector />,
    icon: <IconBoxAlignTopLeft className="h-4 w-4 text-neutral-500" />,
  },
  {
    title: "Contest Infrastructure",
    description:
      "CampScholar comes with a powerful contest infrastructure that allows you to create and manage contests with ease.",
    header: <ContestSection />,
    icon: <IconFileBroken className="h-4 w-4 text-neutral-500" />,
  },
];
