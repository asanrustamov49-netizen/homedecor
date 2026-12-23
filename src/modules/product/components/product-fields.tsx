"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { UseFormReturn } from "react-hook-form";
import { FormField } from "@/components/shared/form-field";
import { Checkbox } from "@/components/ui/checkbox";
import { Input, Select, Textarea } from "@/components/ui/field";
import { MATERIALS } from "@/modules/catalog/attributes";
import type { ProductInput } from "../admin-schemas";
import type { ProductFormValues } from "../product-form-schema";

export type ProductFormApi = UseFormReturn<
  ProductFormValues,
  unknown,
  ProductInput
>;

type FieldsProps = { form: ProductFormApi };

export function NameFields({
  form: { register, formState },
  slugHint,
  onNameChange,
  children,
}: FieldsProps & {
  slugHint: string;
  onNameChange?: (name: string) => void;
  children?: ReactNode;
}) {
  const t = useTranslations("Admin");
  const { errors } = formState;

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <FormField label={t("nameRu")} errorCode={errors.name?.ru?.message}>
        {(control) => (
          <Input
            {...control}
            {...register("name.ru", {
              onChange: ({ target }) => onNameChange?.(target.value),
            })}
          />
        )}
      </FormField>
      <FormField label={t("nameKy")} errorCode={errors.name?.ky?.message}>
        {(control) => <Input {...control} {...register("name.ky")} lang="ky" />}
      </FormField>
      <FormField
        label={t("slug")}
        hint={slugHint}
        errorCode={errors.slug?.message}
      >
        {(control) => <Input {...control} {...register("slug")} />}
      </FormField>
      {children}
    </div>
  );
}

export function DescriptionFields({
  form: { register, formState },
}: FieldsProps) {
  const t = useTranslations("Admin");
  const { errors } = formState;

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <FormField
        label={t("descriptionRu")}
        errorCode={errors.description?.ru?.message}
      >
        {(control) => <Textarea {...control} {...register("description.ru")} />}
      </FormField>
      <FormField
        label={t("descriptionKy")}
        errorCode={errors.description?.ky?.message}
      >
        {(control) => (
          <Textarea {...control} {...register("description.ky")} lang="ky" />
        )}
      </FormField>
    </div>
  );
}

export function DetailFields({ form: { register, formState } }: FieldsProps) {
  const t = useTranslations("Admin");
  const materialName = useTranslations("Materials");
  const { errors } = formState;

  return (
    <div className="grid gap-x-5 gap-y-3 sm:grid-cols-2">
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
  );
}
