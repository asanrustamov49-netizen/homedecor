"use client";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { FormDialog } from "@/components/shared/form-dialog";
import { Button } from "@/components/ui/button";
import type { AdminCategory } from "../manage-categories";
import { CategoryForm } from "./category-form";

export function NewCategoryButton({
  categories,
}: {
  categories: AdminCategory[];
}) {
  const t = useTranslations("Admin");

  return (
    <FormDialog
      title={t("newCategory")}
      trigger={
        <Button type="button">
          <Plus aria-hidden className="size-5" strokeWidth={2} />
          {t("addCategory")}
        </Button>
      }
    >
      {({ close, setDirty }) => (
        <div className="overflow-y-auto p-5 sm:p-7">
          <CategoryForm
            parents={categories}
            onSaved={close}
            onDirtyChange={setDirty}
          />
        </div>
      )}
    </FormDialog>
  );
}
