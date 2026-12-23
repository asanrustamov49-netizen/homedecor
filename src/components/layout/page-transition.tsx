import { ViewTransition, type ReactNode } from "react";

/**
 * Used as `template.tsx`: a template is mounted anew for every page, so the old
 * page fades out and the new one rises in. The motion is in transitions.scss.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      {children}
    </ViewTransition>
  );
}
