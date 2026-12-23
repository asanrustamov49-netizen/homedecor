"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { FormError } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/http/client";
import { mergeGuestData } from "@/modules/cart/merge-guest-data";
import { openPage } from "../open-page";

const ROLES = ["customer", "admin"] as const;

export function DemoLogin({ nextPath }: { nextPath: string }) {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const [isPending, setIsPending] = useState(false);
  const [errorCode, setErrorCode] = useState<string>();

  async function enter(role: (typeof ROLES)[number]) {
    setIsPending(true);
    setErrorCode(undefined);
    try {
      await api.post("/auth/demo", { role });
      await mergeGuestData();
      openPage(
        locale,
        role === "admin" && !nextPath.startsWith("/admin")
          ? "/admin"
          : nextPath,
      );
    } catch (error) {
      setErrorCode(error instanceof ApiError ? error.code : "network_error");
      setIsPending(false);
    }
  }

  return (
    <section className="grid gap-3 rounded-lg bg-accent p-4">
      <h2 className="font-sans text-sm font-medium">{t("demoTitle")}</h2>
      <FormError code={errorCode} />
      <div className="grid gap-2 sm:grid-cols-2">
        {ROLES.map((role) => (
          <Button
            key={role}
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => void enter(role)}
            className="px-3"
          >
            {t(`demo.${role}`)}
          </Button>
        ))}
      </div>
    </section>
  );
}
