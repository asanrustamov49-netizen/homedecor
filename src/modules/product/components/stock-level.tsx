import { useTranslations } from "next-intl";
import { LOW_STOCK } from "../low-stock";

export function StockLevel({ quantity }: { quantity: number }) {
  const t = useTranslations("Admin");

  if (quantity > LOW_STOCK) {
    return <span className="tabular-nums">{t("pieces", { quantity })}</span>;
  }

  return (
    <span className="font-medium whitespace-nowrap text-destructive tabular-nums">
      {quantity === 0 ? t("soldOut") : t("fewLeft", { quantity })}
    </span>
  );
}
