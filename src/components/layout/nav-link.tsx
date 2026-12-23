"use client";

import { Suspense, type ComponentProps } from "react";
import { Link, usePathname } from "@/lib/i18n/navigation";

type NavLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
  /** Also current on the pages below this address. */
  withChildren?: boolean;
};

function ActiveLink({ href, withChildren, ...props }: NavLinkProps) {
  const pathname = usePathname();
  const isCurrent =
    pathname === href || (withChildren && pathname.startsWith(`${href}/`));

  return (
    <Link
      href={href}
      aria-current={isCurrent ? "page" : undefined}
      {...props}
    />
  );
}

/** A menu link that marks the page the visitor is on. */
export function NavLink({ withChildren, ...linkProps }: NavLinkProps) {
  return (
    <Suspense fallback={<Link {...linkProps} />}>
      <ActiveLink {...linkProps} withChildren={withChildren} />
    </Suspense>
  );
}
