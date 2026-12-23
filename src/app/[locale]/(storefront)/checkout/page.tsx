import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { requirePageUser } from "@/lib/auth/access";
import { CheckoutForm } from "@/modules/orders/components/checkout-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Checkout");
  return { title: t("title"), robots: { index: false } };
}

async function CheckoutContent() {
  const user = await requirePageUser("/checkout");
  return <CheckoutForm customerName={user.name} phone={user.phone ?? ""} />;
}

export default async function CheckoutPage() {
  const t = await getTranslations("Checkout");

  return (
    <div className="page-container py-10 lg:py-14">
      <h1 className="mb-10 text-3xl lg:text-5xl">{t("title")}</h1>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <CheckoutContent />
      </Suspense>
    </div>
  );
}
