import { getLocale, getTranslations } from "next-intl/server";
import { Photo } from "@/components/shared/photo";
import { requirePageAdmin } from "@/lib/auth/access";
import { Link } from "@/lib/i18n/navigation";
import { AdminTable } from "@/modules/admin/components/admin-table";
import { PageHeader } from "@/modules/admin/components/page-header";
import { Visibility } from "@/modules/admin/components/visibility";
import { NewCategoryButton } from "@/modules/catalog/components/new-category-button";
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
    <div className="grid grid-cols-1 gap-6">
      <PageHeader title={t("categories")} text={t("categoriesText")}>
        <NewCategoryButton categories={categories} />
      </PageHeader>
      <AdminTable
        headers={[
          <span key="photo" className="sr-only">
            {t("photos")}
          </span>,
          t("name"),
          t("parent"),
          t("products"),
          t("sortOrder"),
          t("state"),
        ]}
      >
        {categories.map((category) => (
          <tr key={category.id}>
            <td data-photo className="md:w-20">
              <div className="relative size-16 overflow-hidden rounded-md bg-muted">
                <Photo src={category.imageUrl} alt="" sizes="64px" />
              </div>
            </td>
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
              <Visibility isActive={category.isActive} />
            </td>
          </tr>
        ))}
      </AdminTable>
    </div>
  );
}
