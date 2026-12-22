import type { ReactNode } from "react";

type EmptyStateProps = {
  title: string;
  text?: string;
  /** "h1" when the message is the whole page. */
  heading?: "h1" | "h2";
  children?: ReactNode;
};

export function EmptyState({
  title,
  text,
  heading: Heading = "h2",
  children,
}: EmptyStateProps) {
  return (
    <div className="grid justify-items-center gap-4 py-20 text-center">
      <Heading className="text-2xl sm:text-3xl">{title}</Heading>
      {text && <p className="max-w-md text-muted-foreground">{text}</p>}
      {children}
    </div>
  );
}
