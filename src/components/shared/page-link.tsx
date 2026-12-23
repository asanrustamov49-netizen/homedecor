"use client";

import { useRef, type ComponentProps } from "react";
import { Link } from "@/lib/i18n/navigation";

/**
 * Opens another page of a list and glides back to its first row. Next.js would
 * jump there at once. The glide itself is `scroll-behavior` in globals.scss.
 */
export function PageLink(props: ComponentProps<typeof Link>) {
  const ref = useRef<HTMLAnchorElement>(null);

  return (
    <Link
      {...props}
      ref={ref}
      scroll={false}
      onNavigate={() => ref.current?.closest("section, main")?.scrollIntoView()}
    />
  );
}
