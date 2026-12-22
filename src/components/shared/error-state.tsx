"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { EmptyState } from "./empty-state";

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  const t = useTranslations("Errors");

  return (
    <div role="alert">
      <EmptyState title={t("title")} text={t("text")}>
        <Button onClick={onRetry}>{t("retry")}</Button>
      </EmptyState>
    </div>
  );
}
