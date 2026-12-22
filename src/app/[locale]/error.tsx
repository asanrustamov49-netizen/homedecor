"use client";

import { ErrorState } from "@/components/shared/error-state";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="page-container">
      <ErrorState onRetry={reset} />
    </main>
  );
}
