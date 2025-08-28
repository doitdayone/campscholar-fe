"use client";
import { useEffect, useState } from "react";

/**
 * Detects if current component is rendered inside iframe in exam mode.
 */
export function useIsExamMode(): boolean {
  const [isExamMode, setIsExamMode] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const isIframe = window.self !== window.top;
        const isExamUrl = window.location.pathname.startsWith("/exam/problem");
        const isInExamMode = isIframe && isExamUrl;
        setIsExamMode(isInExamMode);
      } catch (e) {
        console.warn("Error detecting exam mode:", e);
        setIsExamMode(false);
      }
    }
  }, []);

  return isExamMode;
}
