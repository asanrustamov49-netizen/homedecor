import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";

export function Visibility({ isActive }: { isActive: boolean }) {
  const t = useTranslations("Admin");
  const Icon = isActive ? Eye : EyeOff;

  return (
    <span
      className={
        isActive
          ? "inline-flex items-center gap-1.5 whitespace-nowrap text-primary"
          : "inline-flex items-center gap-1.5 whitespace-nowrap text-muted-foreground"
      }
    >
      <Icon aria-hidden className="size-4" strokeWidth={1.75} />
      {t(isActive ? "visible" : "hidden")}
    </span>
  );
}
