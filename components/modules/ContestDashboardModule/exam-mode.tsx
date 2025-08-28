"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/core/common/alert-dialog";
import { Button } from "@/components/core/common/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/core/common/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/core/common/dialog";
import { Skeleton } from "@/components/core/common/skeleton";
import { toast } from "@/components/core/common/use-toast";
import { useUpdateCheatLogMutation } from "@/store/queries/cheat";
import { useGetContestDataQuery } from "@/store/queries/contests/contestDashboard";
import { useGetProblemsByContestExamModeQuery } from "@/store/queries/problem";
import { AlertTriangle, Lock } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Problem } from "./dummy-problem-list";

interface ContestAnalysisResponse {
  contest: {
    id: string;
    name: string;
    startTime: string;
    endTime: string;
    status: "ongoing" | "completed" | "upcoming";
    totalTeams: number;
    totalParticipants: number;
    totalSubmissions: number;
    teamSize: number;
    createdBy: {
      id: string;
      name: string;
    };
  };
  problems: Array<{
    id: string;
    name: string;
    difficulty: number;
    fileName: string;
    maxScore: number;
    isPublic: boolean;
    createdBy: {
      id: string;
      name: string;
    };
    lastUpdated: string;
    type: "programming" | "sql";
  }> | null;
  submissions: Array<{
    id: string;
    problemId: string;
    submittedBy: {
      id: string;
      name: string;
      avatar?: string;
    };
    submittedAt: string;
    status: "accepted" | "failed";
    passedTestCases: number;
    totalTestCases: number;
    score: number;
    language: string;
  }> | null;
  teams: Array<{
    id: string;
    name: string;
    rank: number;
    score: number;
    problemsSolved: number;
    submissionsCount: number;
    members: Array<{
      id: string;
      name: string;
      isLeader: boolean;
      avatar?: string;
    }>;
  }> | null;
  statistics: {
    totalProblems: number;
    solvedProblems: number;
    averageScore: number;
    highestScore: number;
    totalSubmissions: number;
    languagesUsed: Record<string, number>;
  };
}

// Security violation types
type ViolationType =
  | "tab_switch"
  | "fullscreen_exit"
  | "window_blur"
  | "clipboard_usage"
  | "window_resize"
  | "developer_tools"
  | "browser_extension"
  | "multiple_displays"
  | "context_menu"
  | "drag_drop"
  | "inactivity"
  | "visibility_change"
  | "security_alert";

interface SecurityViolation {
  type: ViolationType;
  timestamp: number;
  details?: string;
}

// Exam settings
interface ExamSettings {
  blockClipboard: boolean;
  blockTabSwitching: boolean;
  blockWindowResize: boolean;
  blockDeveloperTools: boolean;
  detectBrowserExtensions: boolean;
  blockMultipleDisplays: boolean;
  useNewWindow: boolean;
  lockNavigation: boolean;
}

// Move getViolationMessage outside the component to avoid hook dependency issues
function getViolationMessage(type: ViolationType): string {
  switch (type) {
    case "tab_switch":
      return "Tab switching detected. Please stay in the exam window.";
    case "fullscreen_exit":
      return "Fullscreen mode exited. Please return to fullscreen mode.";
    case "window_blur":
      return "Window focus lost. Please keep the exam window focused.";
    case "clipboard_usage":
      return "Clipboard usage detected. Copy/paste is not allowed.";
    case "window_resize":
      return "Window resizing detected. Please maintain fullscreen mode.";
    case "developer_tools":
      return "Developer tools detected. Please close them immediately.";
    case "browser_extension":
      return "Unauthorized browser extensions detected.";
    case "multiple_displays":
      return "Only one display is allowed.";
    case "context_menu":
      return "Right-click is disabled during the exam.";
    case "drag_drop":
      return "Drag and drop is disabled during the exam.";
    case "inactivity":
      return "Inactivity detected. Please remain active during the exam.";
    case "visibility_change":
      return "Window visibility changed. Please keep the exam window visible.";
    case "security_alert":
      return "Security alert triggered.";
    default:
      return "Security violation detected.";
  }
}

export default function ExamMode({
  contestId,
  teamId,
  endTime,
}: {
  contestId: string;
  teamId: string;
  endTime: string;
}) {
  {
    // Add a new state to track if the exam has been completed
    const [examCompleted, setExamCompleted] = useState(false);

    // Check for completion token at the beginning of the component
    useEffect(() => {
      try {
        const completionToken = localStorage.getItem(
          `exam_completed_${contestId}`,
        );
        if (completionToken) {
          try {
            const tokenData = JSON.parse(atob(completionToken));
            if (tokenData.expiresAt > Date.now()) {
              // Token is still valid, prevent re-entry
              toast({
                title: "Exam Already Completed",
                description:
                  "You have already completed this exam and cannot re-enter.",
                variant: "destructive",
              });
              // Set a state to disable the start button
              setExamCompleted(true);
            }
          } catch (e) {
            console.error("Error parsing completion token:", e);
          }
        }
      } catch (error) {
        console.error("Error checking exam completion token:", error);
      }
    }, [contestId]);

    // Query hooks - always call these at the top level
    const { data: contestData, isLoading } = useGetContestDataQuery(
      contestId,
    ) as {
      data: ContestAnalysisResponse | undefined;
      isLoading: boolean;
    };

    const [updateCheatLog] = useUpdateCheatLogMutation();

    const {
      data: problemsResponse,
      isLoading: isLoadingProblems,
      error: errorProblems,
    } = useGetProblemsByContestExamModeQuery({ contestId, teamId: teamId! });
    // Refs
    const securityViolationsRef = useRef<SecurityViolation[]>([]);
    const focusIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const examWindowRef = useRef<Window | null>(null);
    const originalWindowRef = useRef<Window | null>(null);

    // State - always declare all state hooks at the top level
    const [isExamMode, setIsExamMode] = useState(false);
    const [showConfirmDialog, setShowConfirmDialog] = useState(false);
    const [showExitDialog, setShowExitDialog] = useState(false);
    const [timeLeft, setTimeLeft] = useState<{
      hours: number;
      minutes: number;
      seconds: number;
    }>({
      hours: 0,
      minutes: 0,
      seconds: 0,
    });
    const [activeTab, setActiveTab] = useState("problems");
    const [securityViolations, setSecurityViolations] = useState<
      SecurityViolation[]
    >([]);
    const [warningCount, setWarningCount] = useState(0);
    const [examSettings, setExamSettings] = useState<ExamSettings>({
      blockClipboard: true,
      blockTabSwitching: true,
      blockWindowResize: true,
      blockDeveloperTools: true,
      detectBrowserExtensions: true,
      blockMultipleDisplays: true,
      useNewWindow: true,
      lockNavigation: true,
    });

    const isParticipant = Boolean(
      contestData?.problems && contestData?.submissions,
    );

    // Define all callback functions with proper dependencies
    const logSecurityViolation = useCallback(
      (type: ViolationType, details?: string) => {
        const violation: SecurityViolation = {
          type,
          timestamp: Date.now(),
          details,
        };

        // Add to local ref and state for tracking
        securityViolationsRef.current = [
          ...securityViolationsRef.current,
          violation,
        ];
        setSecurityViolations((prev) => [...prev, violation]);
        setWarningCount((prev) => prev + 1);

        // Silently log to server without notifying student
        if (contestData) {
          updateCheatLog({
            name: contestData.contest.name || "Unknown Contest",
            contestId: contestId,
            violation: type,
            detail: details || getViolationMessage(type),
          }).catch((error: any) => {
            // Silently log error without showing to student
            console.error("Error logging violation to server:", error);
          });
        }

        // Update warning count in exam window
        if (examWindowRef.current) {
          examWindowRef.current.postMessage(
            {
              type: "updateWarnings",
              count: securityViolationsRef.current.length,
            },
            "*",
          );
        }

        // Store violations in localStorage for potential recovery
        try {
          localStorage.setItem(
            `exam_violations_${contestId}`,
            JSON.stringify(securityViolationsRef.current),
          );
        } catch (error) {
          console.error("Error storing violations:", error);
        }
      },
      [contestId, contestData, updateCheatLog],
    );

    const updateExamWindowContent = useCallback(() => {
      if (!examWindowRef.current || !contestData) return;

      // Create a simplified version of the exam content for the new window
      let content = "";

      if (activeTab === "problems") {
        const problems: Problem[] =
          problemsResponse?.result.map((item) => ({
            problemId: item.id,
            problemName: item.name,
            difficulty: item.difficulty.toLowerCase() as
              | "easy"
              | "medium"
              | "hard",
            points: item.point,
            resolvedStatus: item.resolvedStatus,
            type: item.type === "PROGRAMMING_LANGUAGE" ? "programming" : "SQL",
            bestSubmission: item.submission
              ? {
                  submittedBy: item.submission.submittedBy || "Unknown",
                  submittedAt: item.submission.submittedAt,
                  testCasesPassed: item.submission.testCasesPassed,
                  totalTestCases: item.submission.totalTestCases,
                  score: item.submission.score,
                }
              : undefined,
          })) ?? [];

        content = `
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px;">
          ${problems
            .map(
              (problem, index) => `
            <div style="border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
              <div style="height: 6px; background-color: ${
                problem.difficulty === "easy"
                  ? "#22c55e"
                  : problem.difficulty === "medium"
                    ? "#f59e0b"
                    : "#ef4444"
              }"></div>
              <div style="padding: 16px;">
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 8px;">
                  <strong>Problem ${index + 1}: ${problem.problemName}</strong>
                  <span style="
                    font-size: 12px; 
                    padding: 2px 8px; 
                    border-radius: 9999px; 
                    background-color: ${
                      problem.difficulty === "easy"
                        ? "#dcfce7"
                        : problem.difficulty === "medium"
                          ? "#fef3c7"
                          : "#fee2e2"
                    };
                    color: ${problem.difficulty === "easy" ? "#166534" : problem.difficulty === "medium" ? "#92400e" : "#b91c1c"};
                  ">
                    ${problem.difficulty.charAt(0).toUpperCase() + problem.difficulty.slice(1)}
                  </span>
                </div>
                <div style="font-size: 14px; color: #6b7280; margin-bottom: 16px;">
                  ${problem.type} • ${problem.points} points
                </div>
                <div style="display: flex; justify-content: flex-end;">
                  <button 
                    class="solve-problem-btn"
                    data-problem-id="${problem.problemId}"
                    style="
                      background-color: #3b82f6; 
                      color: white; 
                      border: none; 
                      padding: 8px 16px; 
                      border-radius: 4px; 
                      cursor: pointer;
                      font-weight: 500;
                    "
                  >
                    Solve Problem
                  </button>
                </div>
                ${
                  problem.bestSubmission
                    ? `
                      <div style="
                        padding: 12px; 
                        border-radius: 6px; 
                        background-color: #f3f4f6;
                        border: 1px solid #d1d5db;
                        margin-top: 16px;
                        font-size: 14px;
                      ">
                        <div><strong>Submitted by:</strong> ${problem.bestSubmission.submittedBy}</div>
                        <div><strong>Test Cases:</strong> ${problem.bestSubmission.testCasesPassed} / ${problem.bestSubmission.totalTestCases}</div>
                        <div><strong>Score:</strong> ${problem.bestSubmission.score.toFixed(0)} / ${problem.points}</div>
                        <div><strong>Submitted At:</strong> ${new Date(problem.bestSubmission.submittedAt).toLocaleString()}</div>
                      </div>
                    `
                    : ""
                }

              </div>
            </div>
          `,
            )
            .join("")}
        </div>
      `;
      } else if (activeTab === "submissions") {
        content = `
      <div style="border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
        <div style="padding: 16px;">
          <h2 style="font-size: 18px; margin-bottom: 16px;">My Submissions</h2>
          <p style="color: #6b7280;">Your submission history will appear here.</p>
        </div>
      </div>
    `;
      } else if (activeTab === "team") {
        content = `
      <div style="border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
        <div style="padding: 16px;">
          <h2 style="font-size: 18px; margin-bottom: 16px;">Team Information</h2>
          <p style="color: #6b7280;">Your team information and collaboration tools will appear here.</p>
        </div>
      </div>
    `;
      } else if (activeTab === "leaderboard") {
        content = `
      <div style="border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
        <div style="padding: 16px;">
          <h2 style="font-size: 18px; margin-bottom: 16px;">Leaderboard</h2>
          <p style="color: #6b7280;">The contest leaderboard will appear here.</p>
        </div>
      </div>
    `;
      } else if (activeTab === "security") {
        content = `
      <div style="border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
        <div style="padding: 16px;">
          <h2 style="font-size: 18px; margin-bottom: 16px;">Security Monitoring</h2>
          <p style="color: #6b7280; margin-bottom: 16px;">This exam is being monitored for academic integrity. The following security measures are active.</p>
          
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-weight: 500;">Fullscreen Enforcement:</span>
              <span style="color: #22c55e;">Active</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-weight: 500;">Tab Switching Prevention:</span>
              <span style="color: #22c55e;">Active</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-weight: 500;">Clipboard Blocking:</span>
              <span style="color: #22c55e;">Active</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-weight: 500;">Developer Tools Detection:</span>
              <span style="color: #22c55e;">Active</span>
            </div>
          </div>
          
          ${
            securityViolations.length > 0
              ? `
            <h3 style="font-size: 16px; font-weight: 500; margin-bottom: 12px;">Security Violations</h3>
            <div style="border: 1px solid #e5e7eb; border-radius: 6px; overflow: hidden;">
              <table style="width: 100%; border-collapse: collapse;">
                <thead style="background-color: #f3f4f6;">
                  <tr>
                    <th style="padding: 8px 16px; text-align: left;">Time</th>
                    <th style="padding: 8px 16px; text-align: left;">Violation</th>
                    <th style="padding: 8px 16px; text-align: left;">Details</th>
                  </tr>
                </thead>
                <tbody>
                  ${securityViolations
                    .map(
                      (violation, index) => `
                    <tr style="border-top: 1px solid #e5e7eb;">
                      <td style="padding: 8px 16px; font-size: 14px;">
                        ${new Date(violation.timestamp).toLocaleTimeString()}
                      </td>
                      <td style="padding: 8px 16px; font-size: 14px; font-weight: 500; color: #ef4444;">
                        ${violation.type.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                      </td>
                      <td style="padding: 8px 16px; font-size: 14px; color: #6b7280;">
                        ${violation.details || getViolationMessage(violation.type)}
                      </td>
                    </tr>
                  `,
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          `
              : '<p style="color: #6b7280;">No security violations detected.</p>'
          }
        </div>
      </div>
    `;
      }

      // Send content to exam window
      examWindowRef.current.postMessage(
        {
          type: "updateContent",
          content: content,
        },
        "*",
      );
    }, [activeTab, contestData, securityViolations]);

    // Security check functions
    const detectDeveloperTools = useCallback(() => {
      if (!examSettings.blockDeveloperTools) return;

      // Check if devtools is open by comparing window.outerHeight and window.innerHeight
      const heightDifference = window.outerHeight - window.innerHeight;
      const widthDifference = window.outerWidth - window.innerWidth;

      if (heightDifference > 200 || widthDifference > 200) {
        logSecurityViolation("developer_tools");
      }

      // Alternative method: check for devtools-specific objects
      if (typeof (window as any).__REDUX_DEVTOOLS_EXTENSION__ !== "undefined") {
        logSecurityViolation(
          "developer_tools",
          "Developer extensions detected",
        );
      }

      // Detect using console.log overrides
      const widthThreshold = window.outerWidth - window.innerWidth > 160;
      const heightThreshold = window.outerHeight - window.innerHeight > 160;

      if (widthThreshold || heightThreshold) {
        logSecurityViolation("developer_tools", "Size differential detected");
      }
    }, [examSettings.blockDeveloperTools, logSecurityViolation]);

    const detectBrowserExtensions = useCallback(() => {
      if (!examSettings.detectBrowserExtensions) return;

      // Check for common extension-injected elements
      const extensionElements = document.querySelectorAll(
        '[id*="extension"], [class*="extension"]',
      );
      if (extensionElements.length > 0) {
        logSecurityViolation(
          "browser_extension",
          `Found ${extensionElements.length} potential extension elements`,
        );
      }

      // Check for modified prototype methods (some extensions modify these)
      const originalToString = Function.prototype.toString;
      const currentToString = Function.prototype.toString;

      if (originalToString.toString() !== currentToString.toString()) {
        logSecurityViolation(
          "browser_extension",
          "Function prototype modified",
        );
      }
    }, [examSettings.detectBrowserExtensions, logSecurityViolation]);

    const detectMultipleDisplays = useCallback(() => {
      if (!examSettings.blockMultipleDisplays) return;

      if (
        window.screen &&
        "availWidth" in window.screen &&
        "width" in window.screen
      ) {
        // Check if available width is significantly different from actual width
        // This can indicate multiple displays
        const screenWidthDifference = Math.abs(
          window.screen.width - window.screen.availWidth,
        );

        if (screenWidthDifference > 100) {
          logSecurityViolation("multiple_displays");
        }
      }
    }, [examSettings.blockMultipleDisplays, logSecurityViolation]);

    const runSecurityChecks = useCallback(() => {
      detectDeveloperTools();
      detectBrowserExtensions();
      detectMultipleDisplays();

      // Check if window is focused
      // if (!document.hasFocus() && examSettings.blockTabSwitching) {
      //   logSecurityViolation("window_blur");
      // }

      // Update timer in exam window
      if (examWindowRef.current) {
        examWindowRef.current.postMessage(
          {
            type: "updateTimer",
            time: `${String(timeLeft.hours).padStart(2, "0")}:${String(timeLeft.minutes).padStart(2, "0")}:${String(
              timeLeft.seconds,
            ).padStart(2, "0")}`,
          },
          "*",
        );
      }
    }, [
      detectDeveloperTools,
      detectBrowserExtensions,
      detectMultipleDisplays,
      examSettings.blockTabSwitching,
      logSecurityViolation,
      timeLeft,
    ]);

    const handleExamWindowMessage = useCallback(
      (event: MessageEvent) => {
        if (!isExamMode) return;

        const { type, key, problemId, violation, details, modifiers } =
          event.data;

        if (type === "keyboardShortcut") {
          const modifierKeys = [];
          if (modifiers?.ctrl) modifierKeys.push("Ctrl");
          if (modifiers?.alt) modifierKeys.push("Alt");
          if (modifiers?.shift) modifierKeys.push("Shift");
          if (modifiers?.meta) modifierKeys.push("Meta");

          const shortcutDescription =
            modifierKeys.length > 0 ? `${modifierKeys.join("+")}+${key}` : key;

          logSecurityViolation(
            "tab_switch",
            `Keyboard shortcut detected: ${shortcutDescription}`,
          );
        } else if (type === "endExam") {
          // ✅ Make sure the endExam function is called when the message is received
          console.log("End Exam event detected");
          endExam(); // This line ensures the endExam function is called
        } else if (type === "windowReady") {
          updateExamWindowContent();
        } else if (type === "navigatedToProblem") {
          console.log(`Student navigated to problem: ${problemId}`);
        } else if (type === "returnedToProblems") {
          updateExamWindowContent();
        } else if (type === "securityViolation") {
          logSecurityViolation(
            (violation as ViolationType) || "tab_switch",
            details || `Security violation: ${violation}`,
          );
          if (
            [
              "developer_tools",
              "multiple_displays",
              "browser_extension",
            ].includes(violation)
          ) {
            examWindowRef.current?.postMessage(
              {
                type: "showSecurityAlert",
                message: `Security violation detected: ${violation.replace(/_/g, " ")}`,
              },
              "*",
            );
          }
        }
      },
      [isExamMode, logSecurityViolation, updateExamWindowContent],
    );

    // Open exam window function
    const openExamWindow = useCallback(() => {
      if (!contestData) return null;

      try {
        // Store reference to original window
        originalWindowRef.current = window;

        // Calculate the width and height for fullscreen
        const width = window.screen.width;
        const height = window.screen.height;

        // Open a new window with specific features
        const examWindow = window.open(
          "",
          "examWindow",
          `width=${width},height=${height},top=0,left=0,toolbar=no,location=no,directories=no,status=no,menubar=no,scrollbars=yes,resizable=no,fullscreen=yes`,
        );

        if (!examWindow) {
          toast({
            title: "Popup Blocked",
            description:
              "Please allow popups for this site to enter exam mode.",
            variant: "destructive",
          });
          return null;
        }

        // Store reference to exam window
        examWindowRef.current = examWindow;

        // Set up the new window
        examWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Secure Exam Mode</title>
        <style>
          body {
            margin: 0;
            padding: 0;
            overflow: hidden;
            font-family: system-ui, -apple-system, sans-serif;
            background-color: white;
            user-select: none; /* Prevent text selection */
          }
          #exam-container {
            width: 100vw;
            height: 100vh;
            overflow: auto;
            position: relative;
          }
          .header {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            background-color: #f9fafb;
            border-bottom: 1px solid #e5e7eb;
            padding: 10px 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            z-index: 100;
          }
          .timer {
            font-family: monospace;
            font-weight: bold;
            background-color: #f3f4f6;
            padding: 6px 12px;
            border-radius: 4px;
          }
          .content {
            margin-top: 60px;
            padding: 20px;
          }
          .warning-badge {
            background-color: #fee2e2;
            color: #b91c1c;
            padding: 4px 8px;
            border-radius: 9999px;
            font-size: 12px;
            display: inline-flex;
            align-items: center;
            margin-left: 8px;
          }
          .end-button {
            background-color: #ef4444;
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 4px;
            cursor: pointer;
            font-weight: 500;
          }
          .end-button:hover {
            background-color: #dc2626;
          }
          iframe {
            border: none;
            width: 100%;
            height: calc(100vh - 60px);
            margin-top: 60px;
            }
            .hidden {
              display: none;
            }
            .watermark {
              position: fixed;
              top: 0;
              left: 0;
              width: 100%;
              height: 100%;
              pointer-events: none;
              z-index: 1000;
              opacity: 0.1;
              font-size: 24px;
              color: #000;
              display: flex;
              justify-content: center;
              align-items: center;
              transform: rotate(-45deg);
              user-select: none;
            }
            .security-alert {
              position: fixed;
              top: 0;
              left: 0;
              width: 100%;
              height: 100%;
              background-color: rgba(239, 68, 68, 0.9);
              z-index: 2000;
              display: flex;
              flex-direction: column;
              justify-content: center;
              align-items: center;
              color: white;
              text-align: center;
              padding: 20px;
            }
            .security-alert h2 {
              font-size: 24px;
              margin-bottom: 16px;
            }
            .security-alert p {
              font-size: 16px;
              margin-bottom: 24px;
              max-width: 600px;
            }
            .security-alert button {
              background-color: white;
              color: #ef4444;
              border: none;
              padding: 8px 16px;
              border-radius: 4px;
              cursor: pointer;
              font-weight: 500;
            }
        </style>
      </head>
      <body>
        <div id="exam-container">
          <div class="watermark" id="watermark"></div>
          <div class="header">
            <div>
              <strong>Exam Mode: ${contestData.contest.name || "Exam"}</strong>
              <span id="warning-badge" class="warning-badge" style="display: none;">
                ⚠️ <span id="warning-count">0</span> Warnings
              </span>
            </div>
              <button 
                id="back-to-list" 
                class="back-button hidden"
                style="
                  margin: 0 12px;
                  background-color: #f3f4f6;
                  color: #111827;
                  border: none;
                  padding: 6px 12px;
                  border-radius: 4px;
                  font-weight: 500;
                  cursor: pointer;
                ">
                ← Back to Problem List
              </button>
            <div style="display: flex; align-items: center; gap: 16px;">
              <div class="timer" id="timer">00:00:00</div>
              <button class="end-button" id="end-exam">End Exam</button>
            </div>
          </div>
          <div id="exam-content" class="content">
            <h2>Loading exam content...</h2>
          </div>
          <iframe id="problem-frame" class="hidden" sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-modals"></iframe>
          
        </div>
        <script>
          // Store the current state
          const state = {
            inProblemView: false,
            currentProblemId: null,
            baseUrl: window.location.origin,
            sessionId: Math.random().toString(36).substring(2, 15),
            lastActivity: Date.now(),
            studentId: "${contestData.submissions?.[0]?.submittedBy.id || "unknown"}"
          };
          
          // Update watermark periodically
          function updateWatermark() {
            const watermark = document.getElementById('watermark');
            const timestamp = new Date().toISOString();
            watermark.innerHTML = \`EXAM SESSION: \${state.sessionId}<br>STUDENT: \${state.studentId}<br>\${timestamp}\`;
          }
          
          // Update watermark immediately and then every 30 seconds
          updateWatermark();
          setInterval(updateWatermark, 30000);
          
          // Track user activity
          function updateActivity() {
            state.lastActivity = Date.now();
          }
          
          // Check for inactivity
          // setInterval(() => {
          //   const inactiveTime = Date.now() - state.lastActivity;
          //   // If inactive for more than 30 seconds, might be in another tab
          //   if (inactiveTime > 30000) {
          //     window.opener.postMessage({ 
          //       type: 'securityViolation', 
          //       violation: 'inactivity',
          //       details: \`Inactive for \${Math.floor(inactiveTime/1000)} seconds\`
          //     }, '*');
          //   }
          // }, 10000);
          
          // Show security alert
          function showSecurityAlert(message) {
            const alertElement = document.getElementById('security-alert');
            const alertMessage = document.getElementById('security-alert-message');
            alertMessage.textContent = message || 'A security violation has been detected and logged.';
            alertElement.classList.remove('hidden');
            
            // Log acknowledgment when button is clicked
            document.getElementById('security-alert-button').onclick = function() {
              alertElement.classList.add('hidden');
              window.opener.postMessage({ 
                type: 'securityViolation', 
                violation: 'security_alert',
                details: 'Security alert acknowledged'
              }, '*');
            };
          }
          
          // Prevent context menu
          document.addEventListener('contextmenu', e => {
            e.preventDefault();
            window.opener.postMessage({ 
              type: 'securityViolation', 
              violation: 'context_menu',
              details: 'Right-click detected'
            }, '*');
          });
          
          // Prevent drag and drop
          document.addEventListener('dragstart', e => {
            e.preventDefault();
            window.opener.postMessage({ 
              type: 'securityViolation', 
              violation: 'drag_drop',
              details: 'Drag operation detected'
            }, '*');
          });
          
          // Track activity
          ['mousemove', 'keydown', 'click', 'scroll'].forEach(event => {
            document.addEventListener(event, updateActivity);
          });
          
          // Prevent keyboard shortcuts
          document.addEventListener('keydown', e => {
            // Track modifiers
            const modifiers = {
              ctrl: e.ctrlKey,
              alt: e.altKey,
              shift: e.shiftKey,
              meta: e.metaKey
            };
            
            if (
              e.key === "Escape" ||
              (e.altKey && e.key === "Tab") ||
              (e.ctrlKey && e.key === "w") ||
              (e.altKey && e.key === "F4") ||
              e.key === "F11" ||
              (e.ctrlKey && e.key === "p") ||
              (e.ctrlKey && e.key === "s") ||
              (e.ctrlKey && e.key === "u") ||
              (e.ctrlKey && e.shiftKey && e.key === "i") ||
              (e.ctrlKey && e.shiftKey && e.key === "c") ||
              (e.ctrlKey && e.shiftKey && e.key === "j") ||
              (e.ctrlKey && e.key === "c") ||
              (e.ctrlKey && e.key === "v") ||
              (e.ctrlKey && e.key === "x")
            ) {
              e.preventDefault();
              e.stopPropagation();
              window.opener.postMessage({ 
                type: 'keyboardShortcut', 
                key: e.key,
                modifiers: modifiers
              }, '*');
            }
          });
          
          // Handle end exam button
          document.getElementById('end-exam').addEventListener('click', () => {
            // Show confirmation dialog before ending exam
            if (confirm("Are you sure you want to end the exam? This action cannot be undone.")) {
              window.opener.postMessage({ type: 'endExam' }, '*');
            }
          });
          
          // Function to navigate to a problem
          function navigateToProblem(problemId) {
            const problemFrame = document.getElementById('problem-frame');
            const examContent = document.getElementById('exam-content');
            document.getElementById('back-to-list')?.classList.remove('hidden');

            // Hiện iframe, ẩn content
            problemFrame.classList.remove('hidden');
            examContent.classList.add('hidden');
            document.getElementById('back-to-list')?.classList.remove('hidden');

            problemFrame.src =  \`\${state.baseUrl}/exam/problem/\${problemId}\`;
            state.inProblemView = true;
            state.currentProblemId = problemId;

            window.opener.postMessage({ 
              type: 'navigatedToProblem', 
              problemId: problemId 
            }, '*');
          }

          
          // Function to return to the problem list
            function returnToProblems() {
              const problemFrame = document.getElementById('problem-frame');
              const examContent = document.getElementById('exam-content');
              document.getElementById('back-to-list')?.classList.add('hidden');

              // Ẩn iframe, hiện lại content
              problemFrame.classList.add('hidden');
              examContent.classList.remove('hidden');
              document.getElementById('back-to-list')?.classList.add('hidden');

              problemFrame.src = 'about:blank';
              state.inProblemView = false;
              state.currentProblemId = null;

              window.opener.postMessage({ type: 'returnedToProblems', shouldForceRender: true }, '*');
            }

            document.getElementById('back-to-list')?.addEventListener('click', () => {
              returnToProblems();
            });

          
          // Listen for messages from parent window
          window.addEventListener('message', (event) => {
            if (event.data.type === 'updateTimer') {
              document.getElementById('timer').textContent = event.data.time;
            }
            else if (event.data.type === 'updateWarnings') {
              const warningCount = event.data.count;
              const warningBadge = document.getElementById('warning-badge');
              document.getElementById('warning-count').textContent = warningCount;
              warningBadge.style.display = warningCount > 0 ? 'inline-flex' : 'none';
            }
            else if (event.data.type === 'updateContent') {
              document.getElementById('exam-content').innerHTML = event.data.content;
              
              // Add event listeners to all solve problem buttons
              const solveButtons = document.querySelectorAll('.solve-problem-btn');
              solveButtons.forEach(button => {
                button.addEventListener('click', (e) => {
                  const target = e.target.closest('.solve-problem-btn');
                  const problemId = target?.dataset.problemId;
                  if (problemId) {
                    navigateToProblem(problemId);
                  }
                });
              });
            }
            else if (event.data.type === 'closeWindow') {
              window.close();
            }
            else if (event.data.type === 'navigateToProblem') {
              navigateToProblem(event.data.problemId);
            }
            else if (event.data.type === 'returnToProblems') {
              returnToProblems();
            }
            else if (event.data.type === 'showSecurityAlert') {
              showSecurityAlert(event.data.message);
            }
          });
          
          // Add a back button event listener to return from problem view
          window.addEventListener('popstate', (event) => {
            if (state.inProblemView) {
              returnToProblems();
            }
          });
          
          // Notify parent when window is about to close
          window.addEventListener('beforeunload', () => {
            window.opener.postMessage({ type: 'windowClosing' }, '*');
          });
          
          // Notify parent when window loses focus
          window.addEventListener('blur', () => {
            window.opener.postMessage({ type: 'windowBlur' }, '*');
          });
          
          // Track visibility changes
          document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'hidden') {
              window.opener.postMessage({ 
                type: 'securityViolation', 
                violation: 'visibility_change',
                details: 'Page visibility changed to hidden'
              }, '*');
            }
          });
          
          // Request fullscreen on load
          window.addEventListener('load', () => {
            try {
              document.documentElement.requestFullscreen();
            } catch (error) {
              console.error('Failed to enter fullscreen:', error);
            }
          });
          
          // Notify parent window is ready
          window.opener.postMessage({ type: 'windowReady' }, '*');
        </script>
      </body>
      </html>
    `);

        // Close the document to finish writing
        examWindow.document.close();

        // Focus the new window
        examWindow.focus();

        return examWindow;
      } catch (error) {
        console.error("Error opening exam window:", error);
        toast({
          title: "Window Error",
          description: "Failed to open exam window. Please try again.",
          variant: "destructive",
        });
        return null;
      }
    }, [contestData]);

    // Start exam mode
    const startExam = useCallback(() => {
      // Reset security violations
      securityViolationsRef.current = [];
      setSecurityViolations([]);
      setWarningCount(0);

      // Open exam window
      const examWindow = openExamWindow();

      if (!examWindow) {
        toast({
          title: "Exam Start Failed",
          description:
            "Failed to open exam window. Please check your popup blocker settings.",
          variant: "destructive",
        });
        return;
      }

      // Start exam
      setShowConfirmDialog(false);
      setIsExamMode(true);

      // Show toast
      toast({
        title: "Exam Started",
        description: "You are now in secure exam mode. Good luck!",
      });

      // Store exam state in localStorage for potential recovery
      try {
        localStorage.setItem(`exam_active_${contestId}`, "true");
      } catch (error) {
        console.error("Error storing exam state:", error);
      }
    }, [contestId, openExamWindow]);

    // Improve the endExam function to ensure the token is properly generated and stored
    const endExam = useCallback(() => {
      // Calculate remaining time in seconds
      const remainingTime =
        timeLeft.hours * 3600 + timeLeft.minutes * 60 + timeLeft.seconds;

      // Create token data with expiration time
      const tokenData = {
        contestId,
        teamId,
        expiresAt: Date.now() + remainingTime * 1000,
        completedAt: Date.now(),
      };

      // Convert to string and encode with Base64
      const token = btoa(JSON.stringify(tokenData));

      // Store token in localStorage to prevent re-entry
      try {
        localStorage.setItem(`exam_completed_${contestId}`, token);
        console.log("Exam completion token stored successfully:", tokenData);

        // Set the exam as completed
        setExamCompleted(true);
      } catch (error) {
        console.error("Error storing exam completion token:", error);

        // Show error toast if token storage fails
        toast({
          title: "Error",
          description:
            "Failed to save exam completion status. Please contact support.",
          variant: "destructive",
        });
      }

      // Close exam window
      if (examWindowRef.current) {
        examWindowRef.current.postMessage({ type: "closeWindow" }, "*");
        examWindowRef.current = null;
      }

      // Clear intervals
      if (focusIntervalRef.current) {
        clearInterval(focusIntervalRef.current);
      }

      // End exam
      setIsExamMode(false);
      setShowExitDialog(false);

      // Show toast

      // Clear exam state from localStorage
      try {
        localStorage.removeItem(`exam_active_${contestId}`);
        localStorage.removeItem(`exam_violations_${contestId}`);
      } catch (error) {
        console.error("Error clearing exam state:", error);
      }
    }, [contestId, timeLeft, teamId]);

    // Update exam settings
    const updateExamSettings = useCallback(
      (settings: Partial<ExamSettings>) => {
        setExamSettings((prev) => ({
          ...prev,
          ...settings,
        }));
      },
      [],
    );

    // Calculate time left based on contest end time
    useEffect(() => {
      if (!contestData || !isExamMode) return;

      const calculateTimeLeft = () => {
        const now = new Date();
        const end = new Date(endTime);
        const totalSeconds = Math.floor((end.getTime() - now.getTime()) / 1000);

        if (totalSeconds <= 0) {
          // Contest has ended, exit exam mode
          setIsExamMode(false);
          return { hours: 0, minutes: 0, seconds: 0 };
        }

        return {
          hours: Math.floor(totalSeconds / 3600),
          minutes: Math.floor((totalSeconds % 3600) / 60),
          seconds: totalSeconds % 60,
        };
      };

      setTimeLeft(calculateTimeLeft());

      const timer = setInterval(() => {
        setTimeLeft(calculateTimeLeft());
      }, 1000);

      return () => clearInterval(timer);
    }, [contestData, isExamMode, endTime]);

    useEffect(() => {
      if (!isExamMode || !examWindowRef.current) return;

      examWindowRef.current.postMessage(
        {
          type: "updateTimer",
          time: `${String(timeLeft.hours).padStart(2, "0")}:${String(
            timeLeft.minutes,
          ).padStart(2, "0")}:${String(timeLeft.seconds).padStart(2, "0")}`,
        },
        "*",
      );
    }, [timeLeft, isExamMode]);

    // Handle key presses to prevent exiting
    useEffect(() => {
      // Handle beforeunload (page refresh/close)
      const handleBeforeUnload = (e: BeforeUnloadEvent) => {
        if (isExamMode) {
          e.preventDefault();
          e.returnValue =
            "Are you sure you want to leave the exam? Your progress may be lost.";
          return e.returnValue;
        }
      };

      if (isExamMode) {
        // Always add beforeunload handler
        window.addEventListener("beforeunload", handleBeforeUnload);

        // Add message listener for exam window communication
        window.addEventListener("message", handleExamWindowMessage);

        // Set up periodic security checks
        focusIntervalRef.current = setInterval(runSecurityChecks, 5000);

        // Update exam window content when tab changes
        updateExamWindowContent();
      }

      return () => {
        window.removeEventListener("beforeunload", handleBeforeUnload);
        window.removeEventListener("message", handleExamWindowMessage);

        if (focusIntervalRef.current) {
          clearInterval(focusIntervalRef.current);
        }
      };
    }, [
      isExamMode,
      runSecurityChecks,
      handleExamWindowMessage,
      updateExamWindowContent,
    ]);

    // Check for previously active exam on component mount
    useEffect(() => {
      try {
        const wasExamActive =
          localStorage.getItem(`exam_active_${contestId}`) === "true";
        const storedViolations = localStorage.getItem(
          `exam_violations_${contestId}`,
        );

        if (wasExamActive) {
          toast({
            title: "Exam Recovery",
            description:
              "Your previous exam session was detected. Please restart the exam.",
            variant: "destructive",
          });
        }

        if (storedViolations) {
          const violations = JSON.parse(
            storedViolations,
          ) as SecurityViolation[];
          securityViolationsRef.current = violations;
          setSecurityViolations(violations);
          setWarningCount(violations.length);
        }
      } catch (error) {
        console.error("Error checking previous exam state:", error);
      }
    }, [contestId]);

    if (isLoading) {
      return <Skeleton className="h-40 w-full" />;
    }

    // If not a participant, don't show exam mode
    if (!isParticipant) {
      return null;
    }

    // Show a minimal interface in the original window
    if (isExamMode) {
      return (
        <Card className="mb-6 overflow-hidden">
          <div className="h-1 bg-primary"></div>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-primary" />
              Exam In Progress
            </CardTitle>
            <CardDescription>
              Your exam is currently running in a separate window. Please do not
              close this window.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              <p className="text-sm text-muted-foreground">
                If you accidentally closed the exam window, click the button
                below to reopen it.
              </p>
            </div>

            <div className="flex justify-end">
              <Button
                onClick={() => {
                  // Close existing window if it exists
                  if (examWindowRef.current) {
                    try {
                      examWindowRef.current.close();
                    } catch (e) {
                      console.error("Error closing exam window:", e);
                    }
                  }

                  // Open a new exam window
                  const newWindow = openExamWindow();
                  if (!newWindow) {
                    toast({
                      title: "Error",
                      description:
                        "Failed to reopen exam window. Please check your popup blocker settings.",
                      variant: "destructive",
                    });
                  }
                }}
              >
                Reopen Exam Window
              </Button>
            </div>
          </CardContent>
        </Card>
      );
    }

    // Show the start exam button for participants
    return (
      <Card className="mb-6 overflow-hidden">
        <div className="h-1 bg-primary"></div>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-primary" />
            Start Exam
          </CardTitle>
          <CardDescription>
            You are registered for this contest. Start the exam when you're
            ready.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <p className="text-sm text-muted-foreground">
              Once you start the exam, you will enter a secure mode where you
              cannot exit until you complete the exam.
            </p>
          </div>

          <div className="flex justify-end">
            <Button
              onClick={() => setShowConfirmDialog(true)}
              disabled={examCompleted}
            >
              {examCompleted ? "Exam Completed" : "Start Exam"}
            </Button>
          </div>
        </CardContent>

        <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm Exam Start</DialogTitle>
              <DialogDescription>
                You are about to start the exam. Please note:
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  <li>You will only get one attempt at this exam</li>
                  <li>The exam will run in a secure window</li>
                  <li>
                    You will not be able to exit or switch tabs during the exam
                  </li>
                  <li>Copy/paste and other shortcuts will be disabled</li>
                  <li>You must click "End Exam" when you're finished</li>
                </ul>
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowConfirmDialog(false)}
              >
                Cancel
              </Button>
              <Button onClick={startExam}>I Understand, Start Exam</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <AlertDialog open={showExitDialog} onOpenChange={setShowExitDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>End Exam?</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to end the exam? This action cannot be
                undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={endExam}>End Exam</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Card>
    );
  }
}
