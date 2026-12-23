import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  /** What the administrator does on this page. */
  text: string;
  children?: ReactNode;
};

export function PageHeader({ title, text, children }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-3xl">{title}</h1>
        <p className="mt-1 max-w-xl text-muted-foreground">{text}</p>
      </div>
      {children}
    </div>
  );
}
