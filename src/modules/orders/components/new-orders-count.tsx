import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/lib/auth/session";
import { countNewOrders } from "../summary";

/** The number next to "Orders". A visitor who is not an administrator sees none. */
export async function NewOrdersCount() {
  const user = await getCurrentUser();
  if (user?.role !== "admin") {
    return null;
  }

  const [t, count] = await Promise.all([
    getTranslations("Admin"),
    countNewOrders(),
  ]);

  return (
    count > 0 && (
      <span className="grid h-6 min-w-6 place-items-center rounded-full bg-mint px-1.5 text-xs font-semibold text-footer tabular-nums max-lg:absolute max-lg:top-1 max-lg:left-1/2 max-lg:h-5 max-lg:min-w-5 max-lg:translate-x-1 lg:ml-auto">
        <span aria-hidden>{count}</span>
        <span className="sr-only">{t("newOrders", { count })}</span>
      </span>
    )
  );
}
