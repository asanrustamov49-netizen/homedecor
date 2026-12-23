import { ArrowRight, Store } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Photo } from "@/components/shared/photo";
import { Button } from "@/components/ui/button";
import { requirePageUser } from "@/lib/auth/access";
import { Link } from "@/lib/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";
import { AccountPanel } from "@/modules/account/components/account-panel";
import { getFavorites } from "@/modules/favorites/favorites";
import { OrderCard } from "@/modules/orders/components/order-card";
import { OrderPhotos } from "@/modules/orders/components/order-photos";
import { OrderTrack } from "@/modules/orders/components/order-track";
import { getLastDelivery } from "@/modules/orders/last-delivery";
import { listOrders } from "@/modules/orders/orders";

const ROOM_PHOTO =
  "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?fm=jpg&q=80&w=1600&h=1200&fit=crop";

const PANEL_LINK =
  "inline-flex min-h-11 items-center text-sm text-primary underline underline-offset-4";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account");
  return { title: t("title"), robots: { index: false } };
}

export default async function AccountPage() {
  const user = await requirePageUser("/account");
  const [t, itemCount, format, locale, orders, favorites, delivery] =
    await Promise.all([
      getTranslations("Account"),
      getTranslations("Orders"),
      getFormatter(),
      getLocale(),
      listOrders({ userId: user.id }, { page: 1, limit: 4 }),
      getFavorites(user.id),
      getLastDelivery(user.id),
    ]);
  const phone = user.phone ?? delivery?.phone;
  const [lastOrder, ...previousOrders] = orders.items;

  return (
    <div className="grid grid-cols-1 gap-6">
      <div>
        <h1 className="text-3xl wrap-anywhere">
          {t("greeting", { name: user.name })}
        </h1>
        <p className="mt-1 text-muted-foreground">{t("overviewText")}</p>
      </div>

      {user.role === "admin" && (
        <div className="relative flex items-center gap-4 rounded-lg bg-card p-5 transition-colors hover:bg-accent">
          <Store
            aria-hidden
            className="size-7 text-primary"
            strokeWidth={1.75}
          />
          <div className="flex-1">
            <Link
              href="/admin"
              className="font-medium after:absolute after:inset-0"
            >
              {t("admin")}
            </Link>
            <p className="text-sm text-muted-foreground">{t("adminText")}</p>
          </div>
          <ArrowRight aria-hidden className="size-5" />
        </div>
      )}

      {lastOrder ? (
        <AccountPanel
          title={t("lastOrder")}
          action={
            <Link href="/account/orders" className={PANEL_LINK}>
              {t("allOrders")}
            </Link>
          }
        >
          <div className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <OrderPhotos photos={lastOrder.photos} isLarge />
            <div className="mr-auto">
              <p className="font-medium">{lastOrder.orderNumber}</p>
              <p className="text-sm text-muted-foreground">
                {format.dateTime(new Date(lastOrder.createdAt), {
                  dateStyle: "long",
                })}
                , {itemCount("itemCount", { count: lastOrder.itemCount })}
              </p>
            </div>
            <p className="font-display text-xl font-semibold tabular-nums">
              {formatPrice(lastOrder.total)}
            </p>
          </div>
          <OrderTrack status={lastOrder.status} />
          <div className="mt-5 flex sm:justify-center">
            <Button asChild>
              <Link href={`/account/orders/${lastOrder.id}`}>
                {t("openOrder")}
              </Link>
            </Button>
          </div>
        </AccountPanel>
      ) : (
        <section className="grid overflow-hidden rounded-lg bg-card sm:grid-cols-2">
          <div className="grid content-center justify-items-start gap-3 p-6 lg:p-8">
            <h2 className="text-2xl">{t("firstOrderTitle")}</h2>
            <p className="text-muted-foreground">{t("firstOrderText")}</p>
            <Button asChild variant="main" className="mt-2">
              <Link href="/catalog">{t("toCatalog")}</Link>
            </Button>
          </div>
          <div className="relative min-h-48 sm:min-h-72">
            <Photo
              src={ROOM_PHOTO}
              alt=""
              sizes="(min-width: 1024px) 28rem, (min-width: 640px) 50vw, 100vw"
            />
          </div>
        </section>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <AccountPanel
          title={t("favorites")}
          action={
            favorites.items.length > 0 && (
              <Link href="/favorites" className={PANEL_LINK}>
                {t("openFavorites")}
              </Link>
            )
          }
        >
          {favorites.items.length > 0 ? (
            <ul className="grid grid-cols-2 gap-3">
              {favorites.items.slice(0, 4).map((product) => (
                <li key={product.id} className="group relative">
                  <div className="relative aspect-4/3 overflow-hidden rounded-md bg-muted">
                    <Photo
                      src={product.imageUrl}
                      alt=""
                      sizes="(min-width: 768px) 14rem, 45vw"
                    />
                  </div>
                  <Link
                    href={`/product/${product.slug}`}
                    className="mt-2 block text-sm group-hover:underline after:absolute after:inset-0"
                  >
                    {product.name[locale]}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">{t("favoritesEmpty")}</p>
          )}
        </AccountPanel>

        <AccountPanel
          title={t("deliveryData")}
          action={
            <Link href="/account/profile" className={PANEL_LINK}>
              {phone ? t("changeData") : t("addPhone")}
            </Link>
          }
        >
          <dl className="grid gap-3">
            {[
              [t("name"), user.name],
              [t("phone"), phone ?? t("noPhone")],
              [
                t("lastAddress"),
                delivery && `${delivery.city}, ${delivery.address}`,
              ],
            ]
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="wrap-anywhere">{value}</dd>
                </div>
              ))}
          </dl>
          <p className="mt-4 rounded-md bg-secondary p-3 text-sm">
            {t("deliveryHint")}
          </p>
        </AccountPanel>
      </div>

      {previousOrders.length > 0 && (
        <AccountPanel title={t("previousOrders")}>
          <ul className="grid gap-5">
            {previousOrders.map((order) => (
              <li key={order.id}>
                <OrderCard order={order} />
              </li>
            ))}
          </ul>
        </AccountPanel>
      )}
    </div>
  );
}
