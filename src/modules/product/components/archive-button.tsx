"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ConfirmButton } from "@/components/shared/confirm-button";
import { FormError } from "@/components/shared/form-field";
import { api, ApiError } from "@/lib/http/client";
import { useRouter } from "@/lib/i18n/navigation";

export function ArchiveButton({ productId }: { productId: number }) {
  const t = useTranslations("Admin");
  const router = useRouter();
  const [errorCode, setErrorCode] = useState<string>();

  async function archive() {
    try {
      await api.delete(`/admin/products/${productId}`);
      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      setErrorCode(error instanceof ApiError ? error.code : "network_error");
    }
  }

  return (
    <div className="grid gap-3">
      <ConfirmButton
        variant="outline"
        title={t("archiveTitle")}
        text={t("archiveText")}
        confirmLabel={t("archive")}
        onConfirm={() => void archive()}
      >
        {t("archive")}
      </ConfirmButton>
      <FormError code={errorCode} />
    </div>
  );
}
