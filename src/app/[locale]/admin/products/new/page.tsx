import { getTranslations } from "next-intl/server";
import { requirePageAdmin } from "@/lib/auth/access";
import { listAllCategories } from "@/modules/catalog/manage-categories";
import { ProductForm } from "@/modules/product/components/product-form";

export default async function NewProductPage() {
  await requirePageAdmin("/admin/products/new");
  const [t, categories] = await Promise.all([
    getTranslations("Admin"),
    listAllCategories(),
  ]);

  return (
    <div className="grid gap-8">
      <h1 className="text-3xl">{t("newProduct")}</h1>
      <ProductForm categories={categories} />
    </div>
  );
}
