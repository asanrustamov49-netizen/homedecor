import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { formatPrice } from "@/lib/utils/price";
import { CartView } from "@/modules/cart/components/cart-view";
import { OrderSteps } from "@/modules/orders/components/order-steps";
import { getDeliveryCost } from "@/modules/orders/delivery";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Cart");
  return { title: t("title"), robots: { index: false } };
}

export default async function CartPage() {
  const [t, product] = await Promise.all([
    getTranslations("Cart"),
    getTranslations("Product"),
  ]);

  return (
    <div className="page-container py-6 lg:py-10">
      <OrderSteps current="cart" />
      <h1 className="mb-6 text-3xl lg:mb-10 lg:text-5xl">{t("title")}</h1>
      <CartView
        deliveryNote={product("deliveryCost", {
          bishkek: formatPrice(getDeliveryCost("bishkek")),
          regions: formatPrice(getDeliveryCost("regions")),
        })}
      />
    </div>
  );
}
