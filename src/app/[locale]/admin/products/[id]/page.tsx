import { getLocale, getTranslations } from "next-intl/server";
import { Photo } from "@/components/shared/photo";
import { requirePageAdmin } from "@/lib/auth/access";
import { orNotFound } from "@/lib/http/page-errors";
import { parseId } from "@/lib/http/params";
import { Link } from "@/lib/i18n/navigation";
import { listAllCategories } from "@/modules/catalog/manage-categories";
import { ArchiveButton } from "@/modules/product/components/archive-button";
import { ImageManager } from "@/modules/product/components/image-manager";
import { ProductForm } from "@/modules/product/components/product-form";
import { getEditableProduct } from "@/modules/product/manage-products";

export default async function EditProductPage({
  params,
}: PageProps<"/[locale]/admin/products/[id]">) {
  const { id } = await params;
  await requirePageAdmin(`/admin/products/${id}`);
  const [t, locale, categories, product] = await Promise.all([
    getTranslations("Admin"),
    getLocale(),
    listAllCategories(),
    orNotFound(async () => getEditableProduct(parseId(id))),
  ]);

  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
          <Photo src={product.images[0]?.url ?? null} alt="" sizes="80px" />
        </div>
        <div className="mr-auto min-w-0 flex-1">
          <h1 className="text-3xl">{product.name[locale]}</h1>
          {product.isActive ? (
            <Link
              href={`/product/${product.slug}`}
              className="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
            >
              {t("openInShop")}
            </Link>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">{t("hidden")}</p>
          )}
        </div>
        {product.isActive && <ArchiveButton productId={product.id} />}
      </div>
      <ImageManager
        key={product.images.map((image) => image.id).join()}
        product={product}
      />
      <ProductForm product={product} categories={categories} />
    </div>
  );
}
