"use client";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { FormDialog } from "@/components/shared/form-dialog";
import { Button } from "@/components/ui/button";
import type { AdminCategory } from "@/modules/catalog/manage-categories";
import { NewProductForm } from "./new-product-form";

// Not loaded on demand: the photos of the list would keep it waiting.
export function NewProductButton({
  categories,
}: {
  categories: AdminCategory[];
}) {
  const t = useTranslations("Admin");

  return (
    <FormDialog
      title={t("newProduct")}
      className="sm:h-[46rem] sm:max-w-5xl"
      trigger={
        <Button type="button">
          <Plus aria-hidden className="size-5" strokeWidth={2} />
          {t("addProduct")}
        </Button>
      }
    >
      {(dialog) => <NewProductForm categories={categories} {...dialog} />}
    </FormDialog>
  );
}
