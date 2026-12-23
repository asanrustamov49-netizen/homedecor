import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { requirePageUser } from "@/lib/auth/access";
import { CheckoutForm } from "@/modules/orders/components/checkout-form";
import { getLastDelivery } from "@/modules/orders/last-delivery";
import { OrderSteps } from "@/modules/orders/components/order-steps";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Checkout");
  return { title: t("title"), robots: { index: false } };
}

async function CheckoutContent() {
  const user = await requirePageUser("/checkout");
  const lastDelivery = await getLastDelivery(user.id);

  return (
    <CheckoutForm
      customerName={user.name}
      phone={user.phone ?? lastDelivery?.phone ?? ""}
      lastDelivery={lastDelivery}
    />
  );
}

export default async function CheckoutPage() {
  const t = await getTranslations("Checkout");

  return (
    <div className="page-container py-6 lg:py-10">
      <OrderSteps current="checkout" />
      <h1 className="mb-6 text-3xl lg:mb-10 lg:text-5xl">{t("title")}</h1>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <CheckoutContent />
      </Suspense>
    </div>
  );
}
