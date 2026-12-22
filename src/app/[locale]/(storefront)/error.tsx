"use client";

import { ErrorState } from "@/components/shared/error-state";

export default function StorefrontError({ reset }: { reset: () => void }) {
  return (
    <div className="page-container">
      <ErrorState onRetry={reset} />
    </div>
  );
}
