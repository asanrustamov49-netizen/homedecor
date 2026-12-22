import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/i18n/navigation";

export default function StorefrontNotFound() {
  const t = useTranslations("NotFound");

  return (
    <div className="page-container">
      <EmptyState heading="h1" title={t("title")} text={t("text")}>
        <Button asChild>
          <Link href="/catalog">{t("action")}</Link>
        </Button>
      </EmptyState>
    </div>
  );
}
