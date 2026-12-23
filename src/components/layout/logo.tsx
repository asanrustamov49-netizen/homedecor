import { cn } from "cn";
import { useId } from "react";
import { siteConfig } from "@/config/site";
import { Link } from "@/lib/i18n/navigation";

/** The same mark as public/icons/logo-mark.svg, white on green when needed. */
export function Logo({ onGreen = false }: { onGreen?: boolean }) {
  const clipId = useId();

  return (
    <Link
      href="/"
      className="flex shrink-0 items-center gap-2 font-display text-lg font-semibold tracking-tight sm:text-xl"
    >
      <svg
        viewBox="8 4 48 58"
        aria-hidden
        className={cn("h-8 w-auto", onGreen ? "text-white" : "text-primary")}
      >
        <clipPath id={clipId}>
          <circle cx="32" cy="29" r="17" />
        </clipPath>
        <path d="M8 62V28a24 24 0 0 1 48 0v34Z" fill="currentColor" />
        <circle
          cx="32"
          cy="29"
          r="17"
          className={onGreen ? "fill-primary" : "fill-white"}
        />
        <path
          clipPath={`url(#${clipId})`}
          d="M26 10Q20 29 26 48M38 10Q44 29 38 48M13 23Q32 17 51 23M13 35Q32 41 51 35"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
        />
      </svg>
      {siteConfig.name}
    </Link>
  );
}
