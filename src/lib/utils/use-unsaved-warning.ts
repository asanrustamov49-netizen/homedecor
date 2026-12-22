"use client";

import { useEffect } from "react";

/** Asks before leaving a changed form by a link, a reload or a closed tab. */
export function useUnsavedWarning(isDirty: boolean, question: string) {
  useEffect(() => {
    if (!isDirty) {
      return;
    }

    const onUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.("a[href]");
      if (link && !window.confirm(question)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    window.addEventListener("beforeunload", onUnload);
    // Capturing runs before the link handler of Next.js.
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [isDirty, question]);
}
