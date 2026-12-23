"use client";

import { Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";

type QuantityInputProps = {
  value: number;
  max: number;
  label: string;
  onChange: (value: number) => void;
};

export function QuantityInput({
  value,
  max,
  label,
  onChange,
}: QuantityInputProps) {
  const t = useTranslations("Cart");
  const buttonClass =
    "grid size-11 place-items-center disabled:opacity-40 enabled:hover:bg-accent";

  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex items-center rounded-full border border-input bg-card"
    >
      <button
        type="button"
        aria-label={t("decrease")}
        data-hint={t("decrease")}
        disabled={value <= 1}
        onClick={() => onChange(Math.min(value - 1, Math.max(max, 1)))}
        className={buttonClass}
      >
        <Minus aria-hidden className="size-4" strokeWidth={1.5} />
      </button>
      <output className="min-w-8 text-center tabular-nums">{value}</output>
      <button
        type="button"
        aria-label={t("increase")}
        data-hint={t("increase")}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className={buttonClass}
      >
        <Plus aria-hidden className="size-4" strokeWidth={1.5} />
      </button>
    </div>
  );
}
