import { getTranslations } from "next-intl/server";
import { formatPrice } from "@/lib/utils/price";
import { getInfoMetadata, InfoPage } from "@/modules/info/components/info-page";
import { DELIVERY_METHODS, getDeliveryCost } from "@/modules/orders/delivery";

export const generateMetadata = () => getInfoMetadata("delivery");

export default async function DeliveryPage() {
  const t = await getTranslations("Checkout");

  return (
    <InfoPage name="delivery">
      <dl className="border-t border-border">
        {DELIVERY_METHODS.map((method) => (
          <div
            key={method}
            className="flex justify-between gap-6 border-b border-border py-4"
          >
            <dt>{t(`methods.${method}`)}</dt>
            <dd className="tabular-nums">
              {formatPrice(getDeliveryCost(method))}
            </dd>
          </div>
        ))}
      </dl>
    </InfoPage>
  );
}
