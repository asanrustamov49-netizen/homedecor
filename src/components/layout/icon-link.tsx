import type { LucideIcon } from "lucide-react";
import { cn } from "cn";
import { NavLink } from "./nav-link";

type IconLinkProps = {
  href: string;
  /** The visible word under the icon. */
  caption: string;
  /** A longer name for screen readers instead of the caption. */
  label?: string;
  icon: LucideIcon;
  count?: number;
  withChildren?: boolean;
  prefetchOnIntent?: boolean;
  className?: string;
};

export function IconLink({
  href,
  caption,
  label,
  icon: Icon,
  count = 0,
  withChildren,
  prefetchOnIntent,
  className,
}: IconLinkProps) {
  return (
    <NavLink
      href={href}
      withChildren={withChildren}
      prefetchOnIntent={prefetchOnIntent}
      className={cn(
        "relative flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-sm px-1 text-xs transition-colors hover:text-primary aria-[current=page]:font-semibold aria-[current=page]:text-primary lg:w-22 lg:flex-none xl:w-26 lg:text-sm lg:hover:bg-white/15 lg:hover:text-white lg:aria-[current=page]:bg-white/15 lg:aria-[current=page]:text-white",
        className,
      )}
    >
      <span className="relative">
        <Icon aria-hidden className="size-6" strokeWidth={1.75} />
        {count > 0 && (
          // A new count is a new element, so it pops again.
          <span
            key={count}
            aria-hidden
            className="pop absolute -top-1.5 -right-2.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-primary px-1 text-[11px] leading-none font-semibold text-primary-foreground tabular-nums lg:bg-saffron lg:text-foreground"
          >
            {count > 99 ? "99+" : count}
          </span>
        )}
      </span>
      {label ? (
        <>
          <span aria-hidden>{caption}</span>
          <span className="sr-only">{label}</span>
        </>
      ) : (
        caption
      )}
    </NavLink>
  );
}
