"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ConfirmButton } from "@/components/shared/confirm-button";
import { FormError, FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input, Select, Textarea } from "@/components/ui/field";
import { api, ApiError } from "@/lib/http/client";
import { setFormError } from "@/lib/http/form-error";
import { useRouter } from "@/lib/i18n/navigation";
import { useUnsavedWarning } from "@/lib/utils/use-unsaved-warning";
import { categoryInputSchema, idSchema } from "../admin-schemas";
import type { AdminCategory } from "../manage-categories";

const formSchema = categoryInputSchema.extend({
  parentId: z
    .string()
    .transform((value) => (value ? Number(value) : null))
    .pipe(idSchema.nullable()),
  sortOrder: z
    .string()
    .transform((value) => (/^\d+$/.test(value.trim()) ? Number(value) : NaN))
    .pipe(categoryInputSchema.shape.sortOrder),
});

type CategoryFormProps = {
  category?: AdminCategory;
  /** Categories that can be chosen as a parent. */
  parents: AdminCategory[];
  /** In a window the list is already behind the form. */
  onSaved?: () => void;
  onDirtyChange?: (isDirty: boolean) => void;
};

export function CategoryForm({
  category,
  parents,
  onSaved,
  onDirtyChange,
}: CategoryFormProps) {
  const t = useTranslations("Admin");
  const locale = useLocale();
  const router = useRouter();
  const [deleteError, setDeleteError] = useState<string>();
  const { register, handleSubmit, setError, reset, formState } = useForm<
    z.input<typeof formSchema>,
    unknown,
    z.output<typeof formSchema>
  >({
    resolver: zodResolver(formSchema),
    defaultValues: {
      slug: category?.slug ?? "",
      parentId: String(category?.parentId ?? ""),
      name: category?.name ?? { ru: "", ky: "" },
      description: category?.description ?? { ru: "", ky: "" },
      sortOrder: String(category?.sortOrder ?? 0),
      isActive: category?.isActive ?? true,
    },
  });
  const { errors, isSubmitting, isSubmitSuccessful, isDirty } = formState;
  const isUnsaved = isDirty && !isSubmitSuccessful;
  useUnsavedWarning(isUnsaved, t("leaveQuestion"));
  useEffect(() => onDirtyChange?.(isUnsaved), [isUnsaved, onDirtyChange]);

  // Next.js keeps a left page hidden, so it would reopen with old values.
  useEffect(
    () => () => {
      reset();
      setDeleteError(undefined);
    },
    [reset],
  );

  function openList() {
    if (onSaved) {
      onSaved();
    } else {
      router.push("/admin/categories");
    }
    router.refresh();
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      await (category
        ? api.patch(`/admin/categories/${category.id}`, values)
        : api.post("/admin/categories", values));
      openList();
    } catch (error) {
      setFormError(error, ["slug", "parentId"], setError);
    }
  });

  async function remove(id: number) {
    try {
      await api.delete(`/admin/categories/${id}`);
      openList();
    } catch (error) {
      setDeleteError(error instanceof ApiError ? error.code : "network_error");
    }
  }

  return (
    <form
      method="post"
      noValidate
      onSubmit={onSubmit}
      className="grid max-w-3xl gap-6"
    >
      <FormError code={errors.root?.message ?? deleteError} />
      <div className="grid gap-6 sm:grid-cols-2">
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
        <FormField label={t("parent")} errorCode={errors.parentId?.message}>
          {(control) => (
            <Select {...control} {...register("parentId")}>
              <option value="">{t("noParent")}</option>
              {parents.map((parent) => (
                <option key={parent.id} value={parent.id}>
                  {parent.name[locale]}
                </option>
              ))}
            </Select>
          )}
        </FormField>
        <FormField
          label={t("sortOrder")}
          hint={t("sortOrderHint")}
          errorCode={errors.sortOrder?.message}
        >
          {(control) => (
            <Input
              {...control}
              {...register("sortOrder")}
              inputMode="numeric"
            />
          )}
        </FormField>
      </div>
      <Checkbox label={t("isActive")} {...register("isActive")} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {t("save")}
        </Button>
        {category && (
          <ConfirmButton
            variant="outline"
            title={t("deleteCategoryTitle")}
            text={t("deleteCategoryText")}
            confirmLabel={t("delete")}
            onConfirm={() => void remove(category.id)}
          >
            {t("delete")}
          </ConfirmButton>
        )}
      </div>
    </form>
  );
}
