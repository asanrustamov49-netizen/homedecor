import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CartView } from "@/modules/cart/components/cart-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Cart");
  return { title: t("title"), robots: { index: false } };
}

export default async function CartPage() {
  const t = await getTranslations("Cart");

  return (
    <div className="page-container py-10 lg:py-14">
      <h1 className="mb-10 text-4xl lg:text-5xl">{t("title")}</h1>
      <CartView />
    </div>
  );
}
