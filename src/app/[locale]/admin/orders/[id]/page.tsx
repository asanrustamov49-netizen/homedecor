import { Phone } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { requirePageAdmin } from "@/lib/auth/access";
import { orNotFound } from "@/lib/http/page-errors";
import { parseId } from "@/lib/http/params";
import { OrderDetails } from "@/modules/orders/components/order-details";
import { OrderStatus } from "@/modules/orders/components/order-status";
import { OrderTrack } from "@/modules/orders/components/order-track";
import { StatusActions } from "@/modules/orders/components/status-actions";
import { getOrder } from "@/modules/orders/orders";

export default async function AdminOrderPage({
  params,
}: PageProps<"/[locale]/admin/orders/[id]">) {
  const { id } = await params;
  await requirePageAdmin(`/admin/orders/${id}`);
  const [t, format, order] = await Promise.all([
    getTranslations("Admin"),
    getFormatter(),
    orNotFound(async () => getOrder(parseId(id))),
  ]);

  return (
    <div className="grid max-w-4xl grid-cols-1 gap-6">
      <div>
        <div className="flex flex-wrap items-center gap-4">
          <h1 className="text-3xl">{order.orderNumber}</h1>
          <OrderStatus status={order.status} />
        </div>
        <p className="mt-2 text-muted-foreground">
          {format.dateTime(new Date(order.createdAt), {
            dateStyle: "long",
            timeStyle: "short",
          })}
        </p>
        <p className="wrap-anywhere text-muted-foreground">{order.email}</p>
      </div>
      <section
        aria-label={t("nextStep")}
        className="grid gap-5 rounded-lg bg-card p-5 lg:p-6"
      >
        <OrderTrack status={order.status} />
        <div className="flex flex-wrap items-start justify-center gap-3 max-sm:justify-start">
          <StatusActions orderId={order.id} status={order.status} />
          <Button asChild variant="outline">
            <a href={`tel:${order.phone}`}>
              <Phone aria-hidden className="size-4" />
              {t("call")}
            </a>
          </Button>
        </div>
      </section>
      <div className="rounded-lg bg-card p-5 lg:p-6">
        <OrderDetails order={order} />
      </div>
    </div>
  );
}
