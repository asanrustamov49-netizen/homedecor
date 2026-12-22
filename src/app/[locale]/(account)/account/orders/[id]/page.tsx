import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Notice } from "@/components/ui/notice";
import { requirePageUser } from "@/lib/auth/access";
import { AppError } from "@/lib/http/app-error";
import { parseId } from "@/lib/http/params";
import { Link } from "@/lib/i18n/navigation";
import { OrderDetails } from "@/modules/orders/components/order-details";
import { OrderStatus } from "@/modules/orders/components/order-status";
import { getOrder } from "@/modules/orders/orders";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Orders");
  return { title: t("order"), robots: { index: false } };
}

async function findOrder(id: string, userId: number) {
  try {
    return await getOrder(parseId(id), { userId });
  } catch (error) {
    if (error instanceof AppError && error.status === 404) {
      notFound();
    }
    throw error;
  }
}

export default async function OrderPage({
  params,
  searchParams,
}: PageProps<"/[locale]/account/orders/[id]">) {
  const [{ id }, { created }] = await Promise.all([params, searchParams]);
  const user = await requirePageUser(`/account/orders/${id}`);
  const [t, format, order] = await Promise.all([
    getTranslations("Orders"),
    getFormatter(),
    findOrder(id, user.id),
  ]);

  return (
    <div className="grid content-start gap-8">
      {created === "1" && <Notice>{t("created")}</Notice>}
      <div>
        <Link
          href="/account/orders"
          className="text-sm text-muted-foreground underline-offset-4 hover:underline"
        >
          {t("title")}
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-4">
          <h1 className="text-4xl">{order.orderNumber}</h1>
          <OrderStatus status={order.status} />
        </div>
        <p className="mt-2 text-muted-foreground">
          {format.dateTime(new Date(order.createdAt), {
            dateStyle: "long",
            timeStyle: "short",
          })}
        </p>
      </div>
      <OrderDetails order={order} />
    </div>
  );
}
