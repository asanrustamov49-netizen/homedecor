"use client";

import { Suspense, useState, type ComponentProps } from "react";
import { Link, usePathname } from "@/lib/i18n/navigation";

type NavLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
  /** Also current on the pages below this address. */
  withChildren?: boolean;
  /**
   * Loads the page ahead when the link is touched, hovered or focused, not as
   * soon as it is visible. For links that are on every page but rarely used.
   */
  prefetchOnIntent?: boolean;
};

function ActiveLink({
  href,
  withChildren,
  prefetchOnIntent,
  ...props
}: NavLinkProps) {
  const pathname = usePathname();
  const [hasIntent, setHasIntent] = useState(false);
  const showIntent = prefetchOnIntent ? () => setHasIntent(true) : undefined;
  const isCurrent =
    pathname === href || (withChildren && pathname.startsWith(`${href}/`));

  return (
    <Link
      href={href}
      aria-current={isCurrent ? "page" : undefined}
      prefetch={prefetchOnIntent && !hasIntent ? false : undefined}
      onPointerEnter={showIntent}
      onFocus={showIntent}
      {...props}
    />
  );
}

/** A menu link that marks the page the visitor is on. */
export function NavLink({
  withChildren,
  prefetchOnIntent,
  ...linkProps
}: NavLinkProps) {
  return (
    <Suspense
      fallback={
        <Link {...linkProps} prefetch={prefetchOnIntent ? false : undefined} />
      }
    >
      <ActiveLink
        {...linkProps}
        withChildren={withChildren}
        prefetchOnIntent={prefetchOnIntent}
      />
    </Suspense>
  );
}
