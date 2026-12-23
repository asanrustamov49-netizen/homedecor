import { cn } from "cn";
import { useTranslations } from "next-intl";
import { ORDER_STATUSES, type OrderStatus } from "../status";
import { STATUS_ICONS } from "./status-icons";

const STEPS = ORDER_STATUSES.filter((status) => status !== "cancelled");

/** Shows how far an order has come. On a phone the names of the steps are hidden. */
export function OrderTrack({ status }: { status: OrderStatus }) {
  const t = useTranslations("OrderStatus");
  const orders = useTranslations("Orders");
  const hint = useTranslations("OrderStatusHint");
  const currentIndex = STEPS.findIndex((step) => step === status);

  return (
    <div className="grid gap-4">
      {status !== "cancelled" && (
        <ol
          aria-label={orders("track")}
          className="isolate grid grid-cols-5 items-start"
        >
          {STEPS.map((step, index) => {
            const Icon = STATUS_ICONS[step];
            const isReached = index <= currentIndex;
            const isCurrent = index === currentIndex;
            return (
              <li
                key={step}
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "relative grid content-start justify-items-center gap-2 text-center text-sm",
                  index > 0 &&
                    "before:absolute before:top-5 before:right-1/2 before:h-0.5 before:w-full before:-translate-y-1/2",
                  isReached ? "before:bg-primary" : "before:bg-border",
                  isCurrent
                    ? "font-semibold"
                    : !isReached && "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "relative z-1 grid size-10 place-items-center rounded-full",
                    isReached
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-card",
                    isCurrent && "ring-4 ring-accent",
                  )}
                >
                  <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                </span>
                <span className="max-sm:sr-only">{t(step)}</span>
              </li>
            );
          })}
        </ol>
      )}
      <p className="text-muted-foreground sm:text-center">{hint(status)}.</p>
    </div>
  );
}
