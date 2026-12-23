import type { ReactNode } from "react";
import { getCurrentUser } from "@/lib/auth/session";
import { LogoutButton } from "@/modules/auth/components/logout-button";

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join("")
    .toUpperCase();
}

/**
 * Who is signed in, the sections and the way out. A guest gets nothing: the
 * page itself sends them to the login page.
 */
export async function AccountCard({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) {
    return null;
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] overflow-hidden rounded-lg bg-primary text-white lg:grid-cols-1">
      <div className="flex items-center gap-3 p-4 lg:flex-col lg:items-start lg:p-5">
        <span
          aria-hidden
          className="grid size-12 shrink-0 place-items-center rounded-full bg-mint font-display text-lg font-semibold text-footer lg:size-14"
        >
          {getInitials(user.name)}
        </span>
        <div className="min-w-0 lg:w-full">
          <p className="font-display text-lg font-semibold wrap-anywhere max-lg:truncate">
            {user.name}
          </p>
          <p className="text-sm wrap-anywhere text-white/85 max-lg:truncate">
            {user.email}
          </p>
        </div>
      </div>
      <div className="bg-card p-2 text-foreground max-lg:col-span-2">
        {children}
      </div>
      <div className="max-lg:col-start-2 max-lg:row-start-1 max-lg:self-center max-lg:pr-2 max-lg:[--ring:#fff] lg:bg-card lg:px-2 lg:pb-2 lg:text-foreground">
        <LogoutButton
          variant="ghost"
          className="px-4 max-lg:hover:bg-white/15 lg:w-full lg:justify-start lg:gap-3 lg:rounded-md lg:px-3 lg:text-base lg:font-normal"
        />
      </div>
    </div>
  );
}
