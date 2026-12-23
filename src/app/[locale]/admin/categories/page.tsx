import { getLocale, getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { requirePageAdmin } from "@/lib/auth/access";
import { Link } from "@/lib/i18n/navigation";
import { AdminTable } from "@/modules/admin/components/admin-table";
import { listAllCategories } from "@/modules/catalog/manage-categories";

export default async function CategoriesPage() {
  await requirePageAdmin("/admin/categories");
  const [t, locale, categories] = await Promise.all([
    getTranslations("Admin"),
    getLocale(),
    listAllCategories(),
  ]);
  const nameById = new Map(
    categories.map(({ id, name }) => [id, name[locale]]),
  );

  return (
    <div className="grid grid-cols-1 gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">{t("categories")}</h1>
        <Button asChild>
          <Link href="/admin/categories/new">{t("addCategory")}</Link>
        </Button>
      </div>
      <AdminTable
        headers={[
          t("name"),
          t("parent"),
          t("products"),
          t("sortOrder"),
          t("state"),
        ]}
      >
        {categories.map((category) => (
          <tr key={category.id}>
            <td>
              <Link
                href={`/admin/categories/${category.id}`}
                className="underline underline-offset-4"
              >
                {category.name[locale]}
              </Link>
            </td>
            <td
              data-label={t("parent")}
              className={category.parentId ? undefined : "max-md:hidden"}
            >
              {category.parentId ? nameById.get(category.parentId) : "—"}
            </td>
            <td data-label={t("products")} className="tabular-nums">
              {category.productCount}
            </td>
            <td data-label={t("sortOrder")} className="tabular-nums">
              {category.sortOrder}
            </td>
            <td data-label={t("state")}>
              {category.isActive ? t("visible") : t("hidden")}
            </td>
          </tr>
        ))}
      </AdminTable>
    </div>
  );
}
