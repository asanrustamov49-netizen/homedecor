"use client";

import { cn } from "cn";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  COLORS,
  COLOR_SWATCHES,
  type Color,
} from "@/modules/catalog/attributes";

const LIGHT_COLORS: readonly Color[] = ["white", "beige", "natural", "yellow"];

type ColorFieldProps = {
  /** Tells apart the groups of one form. */
  name: string;
  value: Color;
  onChange: (color: Color) => void;
};

export function ColorField({ name, value, onChange }: ColorFieldProps) {
  const t = useTranslations("Admin");
  const colorName = useTranslations("Colors");

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm">
        <span className="font-medium">{t("color")}:</span> {colorName(value)}
      </legend>
      <div className="flex flex-wrap gap-1">
        {COLORS.map((color) => (
          <label
            key={color}
            data-hint={colorName(color)}
            className="relative grid size-10 cursor-pointer place-items-center rounded-full border-2 border-transparent transition-colors hover:border-input has-checked:border-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
          >
            <input
              type="radio"
              name={name}
              value={color}
              checked={color === value}
              onChange={() => onChange(color)}
              className="sr-only"
            />
            <span className="sr-only">{colorName(color)}</span>
            <span
              aria-hidden
              className={cn(
                "grid size-7 place-items-center rounded-full border border-input",
                LIGHT_COLORS.includes(color) ? "text-foreground" : "text-white",
              )}
              style={{ backgroundColor: COLOR_SWATCHES[color] }}
            >
              {color === value && <Check className="size-4" strokeWidth={3} />}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
