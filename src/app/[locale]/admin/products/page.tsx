import { getLocale, getTranslations } from "next-intl/server";
import { Pagination } from "@/components/shared/pagination";
import { Photo } from "@/components/shared/photo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { requirePageAdmin } from "@/lib/auth/access";
import { paginationSchema } from "@/lib/http/pagination";
import { Link } from "@/lib/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";
import { AdminTable } from "@/modules/admin/components/admin-table";
import { listAdminProducts } from "@/modules/product/manage-products";

export default async function ProductsPage({
  searchParams,
}: PageProps<"/[locale]/admin/products">) {
  await requirePageAdmin("/admin/products");
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const { page } = paginationSchema.parse(params);
  const [t, locale, products] = await Promise.all([
    getTranslations("Admin"),
    getLocale(),
    listAdminProducts(q, { page, limit: 20 }),
  ]);

  return (
    <div className="grid grid-cols-1 gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">{t("products")}</h1>
        <Button asChild>
          <Link href="/admin/products/new">{t("addProduct")}</Link>
        </Button>
      </div>
      <form role="search" className="flex max-w-lg gap-3">
        <Input
          type="search"
          name="q"
          defaultValue={q}
          aria-label={t("searchProducts")}
          placeholder={t("searchProducts")}
        />
        <Button type="submit" variant="outline">
          {t("find")}
        </Button>
      </form>
      {products.items.length === 0 ? (
        <p className="text-muted-foreground">{t("nothingFound")}</p>
      ) : (
        <AdminTable
          headers={[
            <span key="photo" className="sr-only">
              {t("photos")}
            </span>,
            t("name"),
            t("category"),
            t("price"),
            t("stock"),
            t("state"),
          ]}
        >
          {products.items.map((product) => (
            <tr key={product.id}>
              <td data-photo className="md:w-20">
                <div className="relative aspect-4/3 w-16 overflow-hidden rounded-sm bg-muted">
                  <Photo src={product.imageUrl} alt="" sizes="64px" />
                </div>
              </td>
              <td>
                <Link
                  href={`/admin/products/${product.id}`}
                  className="underline underline-offset-4"
                >
                  {product.name[locale]}
                </Link>
              </td>
              <td data-label={t("category")}>{product.categoryName[locale]}</td>
              <td
                data-label={t("price")}
                className="whitespace-nowrap tabular-nums"
              >
                {product.minPrice === null
                  ? "—"
                  : formatPrice(product.minPrice)}
              </td>
              <td data-label={t("stock")} className="tabular-nums">
                {product.stockQuantity}
              </td>
              <td data-label={t("state")}>
                {product.isActive ? t("visible") : t("hidden")}
              </td>
            </tr>
          ))}
        </AdminTable>
      )}
      <Pagination
        page={products.page}
        limit={products.limit}
        total={products.total}
        hrefForPage={(target) =>
          `/admin/products?${new URLSearchParams({ q, page: String(target) })}`
        }
      />
    </div>
  );
}
