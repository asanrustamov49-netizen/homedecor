import type { ReactNode } from "react";

type AccountPanelProps = {
  title: string;
  /** A link next to the title. */
  action?: ReactNode;
  children: ReactNode;
};

export function AccountPanel({ title, action, children }: AccountPanelProps) {
  return (
    <section className="rounded-lg bg-card p-5 lg:p-6">
      <div className="mb-3 flex min-h-11 flex-wrap items-center justify-between gap-x-4">
        <h2 className="text-xl">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
