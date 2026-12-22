"use client";

import { useTranslations } from "next-intl";
import { useFieldArray, type UseFormReturn } from "react-hook-form";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input, Select } from "@/components/ui/field";
import { COLORS } from "@/modules/catalog/attributes";
import type { ProductInput } from "../admin-schemas";
import { EMPTY_VARIANT, type ProductFormValues } from "../product-form-schema";

type VariantFieldsProps = {
  form: UseFormReturn<ProductFormValues, unknown, ProductInput>;
};

export function VariantFields({ form }: VariantFieldsProps) {
  const t = useTranslations("Admin");
  const colorName = useTranslations("Colors");
  const { register, control, formState } = form;
  const { fields, append, remove } = useFieldArray({
    control,
    name: "variants",
    // The default name "id" would hide the id of the variant.
    keyName: "key",
  });

  return (
    <section className="grid gap-5">
      <h2 className="text-2xl">{t("variants")}</h2>
      {fields.map((field, index) => {
        const errors = formState.errors.variants?.[index];
        return (
          <fieldset
            key={field.key}
            className="grid gap-4 border-t border-border pt-5"
          >
            <legend className="float-left font-medium">
              {t("variantNumber", { number: index + 1 })}
            </legend>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <FormField label={t("color")} errorCode={errors?.color?.message}>
                {(attributes) => (
                  <Select
                    {...attributes}
                    {...register(`variants.${index}.color`)}
                  >
                    {COLORS.map((color) => (
                      <option key={color} value={color}>
                        {colorName(color)}
                      </option>
                    ))}
                  </Select>
                )}
              </FormField>
              <FormField label={t("sku")} errorCode={errors?.sku?.message}>
                {(attributes) => (
                  <Input
                    {...attributes}
                    {...register(`variants.${index}.sku`)}
                  />
                )}
              </FormField>
              <FormField label={t("price")} errorCode={errors?.price?.message}>
                {(attributes) => (
                  <Input
                    {...attributes}
                    {...register(`variants.${index}.price`)}
                    inputMode="decimal"
                  />
                )}
              </FormField>
              <FormField
                label={t("oldPrice")}
                errorCode={errors?.compareAtPrice?.message}
              >
                {(attributes) => (
                  <Input
                    {...attributes}
                    {...register(`variants.${index}.compareAtPrice`)}
                    inputMode="decimal"
                  />
                )}
              </FormField>
              <FormField
                label={t("stock")}
                errorCode={errors?.stockQuantity?.message}
              >
                {(attributes) => (
                  <Input
                    {...attributes}
                    {...register(`variants.${index}.stockQuantity`)}
                    inputMode="numeric"
                  />
                )}
              </FormField>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Checkbox
                label={t("variantActive")}
                {...register(`variants.${index}.isActive`)}
              />
              {fields.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="small"
                  aria-label={t("removeVariantNumber", { number: index + 1 })}
                  onClick={() => remove(index)}
                >
                  {t("removeVariant")}
                </Button>
              )}
            </div>
          </fieldset>
        );
      })}
      <Button
        type="button"
        variant="outline"
        className="justify-self-start"
        disabled={fields.length >= 30}
        onClick={() => append(EMPTY_VARIANT)}
      >
        {t("addVariant")}
      </Button>
    </section>
  );
}
