"use client";

import { useTranslations } from "next-intl";
import { Controller, useFieldArray } from "react-hook-form";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/field";
import { EMPTY_VARIANT } from "../product-form-schema";
import { suggestSku } from "../suggest";
import { ColorField } from "./color-field";
import type { ProductFormApi } from "./product-fields";

export function VariantFields({ form }: { form: ProductFormApi }) {
  const t = useTranslations("Admin");
  const { register, control, getValues, formState } = form;
  const { fields, append, remove } = useFieldArray({
    control,
    name: "variants",
    // The default name "id" would hide the id of the variant.
    keyName: "key",
  });

  function add() {
    const { slug, variants } = getValues();
    const used = variants.map(({ sku }) => sku);
    append({ ...EMPTY_VARIANT, sku: slug ? suggestSku(slug, used) : "" });
  }

  return (
    <div className="@container grid gap-5">
      <p className="text-sm text-muted-foreground">{t("variantsText")}</p>
      {fields.map((field, index) => {
        const errors = formState.errors.variants?.[index];
        return (
          <fieldset
            key={field.key}
            className="grid gap-4 rounded-md border border-border bg-card p-4"
          >
            <legend className="float-left w-full font-medium">
              {t("variantNumber", { number: index + 1 })}
            </legend>
            <Controller
              control={control}
              name={`variants.${index}.color`}
              render={({ field: { value, onChange } }) => (
                <ColorField
                  name={`color-${field.key}`}
                  value={value}
                  onChange={onChange}
                />
              )}
            />
            <div className="grid gap-4 @sm:grid-cols-2 @3xl:grid-cols-4">
              <FormField
                label={t("sku")}
                hint={t("skuHint")}
                errorCode={errors?.sku?.message}
              >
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
                hint={t("oldPriceHint")}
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
        onClick={add}
      >
        {t("addVariant")}
      </Button>
    </div>
  );
}
