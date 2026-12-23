import { cn } from "cn";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";

const STEPS = ["cart", "checkout", "done"] as const;

/** Shows how much is left until the order is placed. */
export function OrderSteps({ current }: { current: (typeof STEPS)[number] }) {
  const t = useTranslations("Checkout");
  const currentIndex = STEPS.indexOf(current);

  return (
    <ol
      aria-label={t("steps.label")}
      className="mb-6 flex flex-wrap items-center gap-x-2.5 gap-y-2 text-sm sm:gap-x-3 lg:mb-8"
    >
      {STEPS.map((step, index) => {
        const isPassed = index < currentIndex || current === "done";
        const isCurrent = index === currentIndex;

        return (
          <li
            key={step}
            aria-current={isCurrent ? "step" : undefined}
            className={cn(
              "flex items-center gap-1.5 sm:gap-2",
              isCurrent ? "font-semibold" : "text-muted-foreground",
              index > 0 &&
                "before:mr-1 before:hidden before:h-px before:w-10 before:bg-input sm:before:block",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "grid size-7 place-items-center rounded-full border text-xs font-semibold tabular-nums",
                isPassed || isCurrent
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input",
              )}
            >
              {isPassed ? (
                <Check className="size-4" strokeWidth={2.5} />
              ) : (
                index + 1
              )}
            </span>
            {step === "cart" && current === "checkout" ? (
              <Link
                href="/cart"
                className="flex min-h-11 items-center underline underline-offset-4"
              >
                {t("steps.cart")}
              </Link>
            ) : (
              t(`steps.${step}`)
            )}
          </li>
        );
      })}
    </ol>
  );
}
