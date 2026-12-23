import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { Notice } from "@/components/ui/notice";
import { requirePageUser } from "@/lib/auth/access";
import { orNotFound } from "@/lib/http/page-errors";
import { parseId } from "@/lib/http/params";
import { Link } from "@/lib/i18n/navigation";
import { OrderDetails } from "@/modules/orders/components/order-details";
import { OrderSteps } from "@/modules/orders/components/order-steps";
import { OrderTrack } from "@/modules/orders/components/order-track";
import { OrderStatus } from "@/modules/orders/components/order-status";
import { getOrder } from "@/modules/orders/orders";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Orders");
  return { title: t("order"), robots: { index: false } };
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
    orNotFound(async () => getOrder(parseId(id), { userId: user.id })),
  ]);

  return (
    <div className="grid grid-cols-1 content-start gap-6">
      {created === "1" && (
        <div>
          <OrderSteps current="done" />
          <Notice>{t("created")}</Notice>
        </div>
      )}
      <div>
        <Link
          href="/account/orders"
          className="inline-flex min-h-11 items-center gap-2 text-sm underline-offset-4 hover:underline"
        >
          <ArrowLeft aria-hidden className="size-4" />
          {t("title")}
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-4">
          <h1 className="text-3xl">{order.orderNumber}</h1>
          <OrderStatus status={order.status} />
        </div>
        <p className="mt-2 text-muted-foreground">
          {format.dateTime(new Date(order.createdAt), {
            dateStyle: "long",
            timeStyle: "short",
          })}
        </p>
      </div>
      <section
        aria-label={t("track")}
        className="rounded-lg bg-card p-5 lg:p-6"
      >
        <OrderTrack status={order.status} />
      </section>
      <div className="rounded-lg bg-card p-5 lg:p-6">
        <OrderDetails order={order} />
      </div>
    </div>
  );
}
