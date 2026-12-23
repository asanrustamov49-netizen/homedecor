"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { FormError, FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { api } from "@/lib/http/client";
import { setFormError } from "@/lib/http/form-error";
import { useRouter } from "@/lib/i18n/navigation";
import { useUnsavedWarning } from "@/lib/utils/use-unsaved-warning";
import type { AdminCategory } from "@/modules/catalog/manage-categories";
import type { ProductInput } from "../admin-schemas";
import type { EditableProduct } from "../manage-products";
import {
  productFormSchema,
  toFormValues,
  type ProductFormValues,
} from "../product-form-schema";
import { DescriptionFields, DetailFields, NameFields } from "./product-fields";
import { VariantFields } from "./variant-fields";

type ProductFormProps = {
  product: EditableProduct;
  categories: AdminCategory[];
};

/** Changes a saved product. A new one is made in NewProductForm. */
export function ProductForm({ product, categories }: ProductFormProps) {
  const t = useTranslations("Admin");
  const locale = useLocale();
  const router = useRouter();
  const [isSaved, setIsSaved] = useState(false);
  const form = useForm<ProductFormValues, unknown, ProductInput>({
    resolver: zodResolver(productFormSchema),
    values: toFormValues(product),
  });
  const { register, handleSubmit, setError, reset, formState } = form;
  const { errors, isSubmitting, isDirty } = formState;
  useUnsavedWarning(isDirty && !isSubmitting, t("leaveQuestion"));

  // Next.js keeps a left page hidden, so it would reopen with old values.
  useEffect(
    () => () => {
      reset();
      setIsSaved(false);
    },
    [reset],
  );

  const onSubmit = handleSubmit(async (values) => {
    setIsSaved(false);
    try {
      const { data } = await api.patch<EditableProduct>(
        `/admin/products/${product.id}`,
        values,
      );
      reset(toFormValues(data));
      setIsSaved(true);
      router.refresh();
    } catch (error) {
      setFormError(error, ["slug", "categoryId"], setError);
    }
  });

  return (
    <form method="post" noValidate onSubmit={onSubmit} className="grid gap-6">
      <section className="grid gap-5 rounded-lg bg-card p-5 lg:p-6">
        <h2 className="text-xl">{t("stepMain")}</h2>
        <NameFields form={form} slugHint={t("slugHint")}>
          <FormField
            label={t("category")}
            errorCode={errors.categoryId?.message}
          >
            {(control) => (
              <Select {...control} {...register("categoryId")}>
                <option value="">{t("chooseCategory")}</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name[locale]}
                  </option>
                ))}
              </Select>
            )}
          </FormField>
        </NameFields>
      </section>
      <section className="grid gap-5 rounded-lg bg-card p-5 lg:p-6">
        <h2 className="text-xl">{t("variants")}</h2>
        <VariantFields form={form} />
      </section>
      <section className="grid gap-5 rounded-lg bg-card p-5 lg:p-6">
        <h2 className="text-xl">{t("stepDetails")}</h2>
        <DescriptionFields form={form} />
        <DetailFields form={form} />
      </section>
      {/* The form is long: saving is always within reach. */}
      <div className="sticky bottom-0 z-10 -mx-5 grid gap-3 border-t border-border bg-card px-5 py-3 sm:mx-0 sm:rounded-t-lg sm:border">
        <FormError code={errors.root?.message} />
        {isSaved && !isDirty && <Notice>{t("saved")}</Notice>}
        <Button
          type="submit"
          variant="main"
          disabled={isSubmitting}
          className="sm:justify-self-start"
        >
          {t("save")}
        </Button>
      </div>
    </form>
  );
}
