import { cn } from "cn";
import type { ReactNode } from "react";

type NoticeProps = { tone?: "info" | "error"; children: ReactNode };

export function Notice({ tone = "info", children }: NoticeProps) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-sm border px-4 py-3 text-sm",
        tone === "error"
          ? "border-destructive text-destructive"
          : "border-border bg-secondary",
      )}
    >
      {children}
    </div>
  );
}
