import { Archive, Armchair, Flower2, Lamp, Sofa } from "lucide-react";
import type { ComponentProps } from "react";
import type { NavigationIcon } from "@/components/layout/header";

/** Lucide has no furniture table, only a table of cells. */
function DiningTable(props: ComponentProps<NavigationIcon>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M2.5 7h19v3.5h-19zM5.5 10.5 4 20M18.5 10.5 20 20" />
    </svg>
  );
}

/** Sections added later in the admin area simply have no icon. */
export const CATEGORY_ICONS: Partial<Record<string, NavigationIcon>> = {
  sofas: Sofa,
  tables: DiningTable,
  chairs: Armchair,
  storage: Archive,
  lighting: Lamp,
  decor: Flower2,
};
