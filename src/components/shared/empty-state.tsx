import type { ReactNode } from "react";

type EmptyStateProps = { title: string; text?: string; children?: ReactNode };

export function EmptyState({ title, text, children }: EmptyStateProps) {
  return (
    <div className="grid justify-items-center gap-4 py-20 text-center">
      <h2 className="text-2xl sm:text-3xl">{title}</h2>
      {text && <p className="max-w-md text-muted-foreground">{text}</p>}
      {children}
    </div>
  );
}
