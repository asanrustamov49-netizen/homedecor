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
import { FilterTabs } from "@/modules/admin/components/filter-tabs";
import { PageHeader } from "@/modules/admin/components/page-header";
import { Visibility } from "@/modules/admin/components/visibility";
import { listAllCategories } from "@/modules/catalog/manage-categories";
import { NewProductButton } from "@/modules/product/components/new-product-button";
import { StockLevel } from "@/modules/product/components/stock-level";
import {
  countProductsByState,
  listAdminProducts,
  PRODUCT_STATES,
  type ProductState,
} from "@/modules/product/manage-products";

const STATE_LABELS = {
  all: "all",
  low: "lowStock",
  hidden: "hiddenProducts",
} as const satisfies Record<ProductState, string>;

type Filters = { state: ProductState; q?: string; page?: number };

function hrefFor({ state, q, page }: Filters) {
  const params = new URLSearchParams();
  if (state !== "all") params.set("state", state);
  if (q) params.set("q", q);
  if (page) params.set("page", String(page));
  const search = params.toString();
  return search ? `/admin/products?${search}` : "/admin/products";
}

export default async function ProductsPage({
  searchParams,
}: PageProps<"/[locale]/admin/products">) {
  await requirePageAdmin("/admin/products");
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const state = PRODUCT_STATES.find((name) => name === params.state) ?? "all";
  const { page } = paginationSchema.parse(params);
  const [t, locale, products, counts, categories] = await Promise.all([
    getTranslations("Admin"),
    getLocale(),
    listAdminProducts(q, { page, limit: 20 }, state),
    countProductsByState(),
    listAllCategories(),
  ]);

  return (
    <div className="grid grid-cols-1 gap-6">
      <PageHeader title={t("products")} text={t("productsText")}>
        <NewProductButton categories={categories} />
      </PageHeader>
      <FilterTabs
        label={t("state")}
        tabs={PRODUCT_STATES.map((name) => ({
          href: hrefFor({ state: name }),
          name: t(STATE_LABELS[name]),
          count: counts[name],
          isCurrent: name === state,
        }))}
      />
      <form role="search" className="flex flex-wrap gap-3">
        <Input
          type="search"
          name="q"
          defaultValue={q}
          aria-label={t("searchProducts")}
          placeholder={t("searchProducts")}
          className="flex-1 sm:max-w-80"
        />
        {state !== "all" && <input type="hidden" name="state" value={state} />}
        <Button type="submit" variant="outline">
          {t("find")}
        </Button>
        {q && (
          <Button asChild variant="ghost">
            <Link href={hrefFor({ state })}>{t("resetSearch")}</Link>
          </Button>
        )}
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
                <div className="relative size-16 overflow-hidden rounded-md bg-muted">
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
              <td data-label={t("stock")}>
                <StockLevel quantity={product.stockQuantity} />
              </td>
              <td data-label={t("state")}>
                <Visibility isActive={product.isActive} />
              </td>
            </tr>
          ))}
        </AdminTable>
      )}
      <Pagination
        page={products.page}
        limit={products.limit}
        total={products.total}
        hrefForPage={(target) => hrefFor({ state, q, page: target })}
      />
    </div>
  );
}
