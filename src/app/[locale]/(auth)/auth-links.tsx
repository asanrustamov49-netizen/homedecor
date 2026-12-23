import { getLocale } from "next-intl/server";
import { safeNextPath } from "@/lib/auth/next-path";
import { getCurrentUser } from "@/lib/auth/session";
import { Link, redirect } from "@/lib/i18n/navigation";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Where to go after signing in. A signed-in user goes there at once. */
export async function getNextPath(searchParams: SearchParams) {
  const [{ next }, user] = await Promise.all([searchParams, getCurrentUser()]);
  const nextPath = safeNextPath(next);

  if (user) {
    redirect({ href: nextPath, locale: await getLocale() });
  }

  return nextPath;
}

export function AuthLink({
  pathname,
  nextPath,
  children,
}: {
  pathname: string;
  nextPath?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={{ pathname, query: nextPath ? { next: nextPath } : undefined }}
      className="flex min-h-11 items-center underline underline-offset-4"
    >
      {children}
    </Link>
  );
}
