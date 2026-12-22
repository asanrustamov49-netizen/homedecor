import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/i18n/navigation";

type IconLinkProps = {
  href: string;
  label: string;
  icon: LucideIcon;
  count?: number;
  className?: string;
};

export function IconLink({
  href,
  label,
  icon: Icon,
  count = 0,
  className,
}: IconLinkProps) {
  return (
    <Button asChild variant="ghost" size="icon" className={className}>
      <Link href={href} aria-label={label} className="relative">
        <Icon aria-hidden className="size-5" strokeWidth={1.5} />
        {count > 0 && (
          <span
            aria-hidden
            className="absolute top-1 right-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-primary px-1 text-[11px] leading-none text-primary-foreground tabular-nums"
          >
            {count > 99 ? "99+" : count}
          </span>
        )}
      </Link>
    </Button>
  );
}
