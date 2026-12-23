import { cn } from "cn";
import { Link } from "@/lib/i18n/navigation";

type FilterTabsProps = {
  label: string;
  tabs: { href: string; name: string; count: number; isCurrent: boolean }[];
};

/** Filters with one click and shows how much is behind each of them. */
export function FilterTabs({ label, tabs }: FilterTabsProps) {
  return (
    <nav
      aria-label={label}
      className="-mx-5 overflow-x-auto px-5 lg:mx-0 lg:px-0"
    >
      <ul className="flex gap-2 py-1 md:flex-wrap">
        {tabs.map(({ href, name, count, isCurrent }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={isCurrent ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-2 rounded-full px-4 text-sm whitespace-nowrap transition-colors",
                isCurrent
                  ? "bg-primary font-medium text-primary-foreground"
                  : "bg-card hover:bg-accent",
              )}
            >
              {name}{" "}
              <span
                className={cn(
                  "tabular-nums",
                  !isCurrent && "text-muted-foreground",
                )}
              >
                {count}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
