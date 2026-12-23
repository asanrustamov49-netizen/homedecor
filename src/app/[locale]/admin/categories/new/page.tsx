import { getTranslations } from "next-intl/server";
import { requirePageAdmin } from "@/lib/auth/access";
import { CategoryForm } from "@/modules/catalog/components/category-form";
import { listAllCategories } from "@/modules/catalog/manage-categories";

export default async function NewCategoryPage() {
  await requirePageAdmin("/admin/categories/new");
  const [t, categories] = await Promise.all([
    getTranslations("Admin"),
    listAllCategories(),
  ]);

  return (
    <div className="grid gap-8">
      <h1 className="text-3xl">{t("newCategory")}</h1>
      <CategoryForm parents={categories} />
    </div>
  );
}
