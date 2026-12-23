import { getLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Photo } from "@/components/shared/photo";
import { requirePageAdmin } from "@/lib/auth/access";
import { CategoryForm } from "@/modules/catalog/components/category-form";
import { listAllCategories } from "@/modules/catalog/manage-categories";

export default async function CategoryPage({
  params,
}: PageProps<"/[locale]/admin/categories/[id]">) {
  const { id } = await params;
  await requirePageAdmin(`/admin/categories/${id}`);
  const [locale, categories] = await Promise.all([
    getLocale(),
    listAllCategories(),
  ]);
  const category = categories.find((item) => String(item.id) === id);

  if (!category) {
    notFound();
  }

  return (
    <div className="grid gap-6">
      <div className="flex items-center gap-4">
        <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
          <Photo src={category.imageUrl} alt="" sizes="80px" />
        </div>
        <h1 className="text-3xl">{category.name[locale]}</h1>
      </div>
      <div className="rounded-lg bg-card p-5 lg:p-6">
        <CategoryForm
          key={JSON.stringify(category)}
          category={category}
          parents={categories.filter((item) => item.id !== category.id)}
        />
      </div>
    </div>
  );
}
