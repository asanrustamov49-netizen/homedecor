"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { FormError } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/http/client";

export function LogoutButton() {
  const t = useTranslations("Account");
  const locale = useLocale();
  const [isPending, setIsPending] = useState(false);
  const [errorCode, setErrorCode] = useState<string>();

  async function logout() {
    setIsPending(true);
    setErrorCode(undefined);

    try {
      await api.post("/auth/logout");
      // Replaces the page, so personal data does not stay in the browser.
      window.location.replace(`/${locale}`);
    } catch (error) {
      setErrorCode(error instanceof ApiError ? error.code : "network_error");
      setIsPending(false);
    }
  }

  return (
    <div className="grid gap-3">
      <Button
        type="button"
        variant="outline"
        disabled={isPending}
        onClick={logout}
      >
        {t("logout")}
      </Button>
      <FormError code={errorCode} />
    </div>
  );
}
