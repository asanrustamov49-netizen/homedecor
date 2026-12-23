import type { ReactNode } from "react";
import { PageTransition } from "@/components/layout/page-transition";

/** Moves between the shop, sign-in and admin, where the whole frame changes. */
export default function FrameTemplate({ children }: { children: ReactNode }) {
  return (
    <PageTransition>
      {/* One element, so the header inside keeps its own place. */}
      <div>{children}</div>
    </PageTransition>
  );
}
