import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/i18n/navigation";

type PaginationProps = {
  page: number;
  limit: number;
  total: number;
  hrefForPage: (page: number) => string;
};

export async function Pagination({
  page,
  limit,
  total,
  hrefForPage,
}: PaginationProps) {
  const t = await getTranslations("Pagination");
  const lastPage = Math.max(1, Math.ceil(total / limit));

  if (lastPage === 1) {
    return null;
  }

  return (
    <nav
      aria-label={t("label")}
      className="mt-12 flex items-center justify-center gap-6"
    >
      {page > 1 && (
        <Button asChild variant="outline">
          <Link href={hrefForPage(page - 1)} rel="prev">
            {t("previous")}
          </Link>
        </Button>
      )}
      <span className="text-sm tabular-nums">
        {t("position", { page, lastPage })}
      </span>
      {page < lastPage && (
        <Button asChild variant="outline">
          <Link href={hrefForPage(page + 1)} rel="next">
            {t("next")}
          </Link>
        </Button>
      )}
    </nav>
  );
}
