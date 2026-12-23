"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { FormError, FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input, Select, Textarea } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { api } from "@/lib/http/client";
import { setFormError } from "@/lib/http/form-error";
import { useRouter } from "@/lib/i18n/navigation";
import { useUnsavedWarning } from "@/lib/utils/use-unsaved-warning";
import { MATERIALS } from "@/modules/catalog/attributes";
import type { AdminCategory } from "@/modules/catalog/manage-categories";
import type { ProductInput } from "../admin-schemas";
import type { EditableProduct } from "../manage-products";
import {
  EMPTY_PRODUCT,
  productFormSchema,
  toFormValues,
  type ProductFormValues,
} from "../product-form-schema";
import { VariantFields } from "./variant-fields";

type ProductFormProps = {
  product?: EditableProduct;
  categories: AdminCategory[];
};

export function ProductForm({ product, categories }: ProductFormProps) {
  const t = useTranslations("Admin");
  const materialName = useTranslations("Materials");
  const locale = useLocale();
  const router = useRouter();
  const [isSaved, setIsSaved] = useState(false);
  const form = useForm<ProductFormValues, unknown, ProductInput>({
    resolver: zodResolver(productFormSchema),
    defaultValues: EMPTY_PRODUCT,
    values: product && toFormValues(product),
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
      if (product) {
        const { data } = await api.patch<EditableProduct>(
          `/admin/products/${product.id}`,
          values,
        );
        reset(toFormValues(data));
        setIsSaved(true);
        router.refresh();
      } else {
        const { data } = await api.post<{ id: number }>(
          "/admin/products",
          values,
        );
        reset(undefined, { keepValues: true });
        router.push(`/admin/products/${data.id}`);
      }
    } catch (error) {
      setFormError(error, ["slug", "categoryId"], setError);
    }
  });

  return (
    <form method="post" noValidate onSubmit={onSubmit} className="grid gap-10">
      <div className="grid max-w-3xl gap-6 sm:grid-cols-2">
        <FormField label={t("nameRu")} errorCode={errors.name?.ru?.message}>
          {(control) => <Input {...control} {...register("name.ru")} />}
        </FormField>
        <FormField label={t("nameKy")} errorCode={errors.name?.ky?.message}>
          {(control) => (
            <Input {...control} {...register("name.ky")} lang="ky" />
          )}
        </FormField>
        <FormField
          label={t("descriptionRu")}
          errorCode={errors.description?.ru?.message}
        >
          {(control) => (
            <Textarea {...control} {...register("description.ru")} />
          )}
        </FormField>
        <FormField
          label={t("descriptionKy")}
          errorCode={errors.description?.ky?.message}
        >
          {(control) => (
            <Textarea {...control} {...register("description.ky")} lang="ky" />
          )}
        </FormField>
        <FormField
          label={t("slug")}
          hint={t("slugHint")}
          errorCode={errors.slug?.message}
        >
          {(control) => <Input {...control} {...register("slug")} />}
        </FormField>
        <FormField label={t("category")} errorCode={errors.categoryId?.message}>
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
        <FormField label={t("material")} errorCode={errors.material?.message}>
          {(control) => (
            <Select {...control} {...register("material")}>
              {MATERIALS.map((material) => (
                <option key={material} value={material}>
                  {materialName(material)}
                </option>
              ))}
            </Select>
          )}
        </FormField>
        <div className="grid grid-cols-3 gap-3">
          {(["widthCm", "heightCm", "depthCm"] as const).map((name) => (
            <FormField
              key={name}
              label={t(name)}
              errorCode={errors[name]?.message}
            >
              {(control) => (
                <Input {...control} {...register(name)} inputMode="numeric" />
              )}
            </FormField>
          ))}
        </div>
        <Checkbox label={t("isActive")} {...register("isActive")} />
        <Checkbox label={t("isFeatured")} {...register("isFeatured")} />
      </div>

      <VariantFields form={form} />

      {!product && (
        <p className="text-sm text-muted-foreground">{t("photosLater")}</p>
      )}
      {/* The form is long: on a phone saving is always within reach. */}
      <div className="sticky bottom-0 z-10 -mx-5 grid gap-3 border-t border-border bg-background px-5 py-3 sm:static sm:mx-0 sm:max-w-3xl sm:justify-items-start sm:border-0 sm:p-0">
        <FormError code={errors.root?.message} />
        {isSaved && !isDirty && <Notice>{t("saved")}</Notice>}
        <Button type="submit" variant="main" disabled={isSubmitting}>
          {t("save")}
        </Button>
      </div>
    </form>
  );
}
