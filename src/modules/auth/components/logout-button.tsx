"use client";

import { LogOut } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState, type ComponentProps } from "react";
import { FormError } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/http/client";

type LogoutButtonProps = Pick<
  ComponentProps<typeof Button>,
  "variant" | "className"
>;

export function LogoutButton({
  variant = "outline",
  className,
}: LogoutButtonProps) {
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
        variant={variant}
        className={className}
        disabled={isPending}
        onClick={logout}
      >
        <LogOut aria-hidden className="size-5" strokeWidth={1.75} />
        {t("logout")}
      </Button>
      <FormError code={errorCode} />
    </div>
  );
}
