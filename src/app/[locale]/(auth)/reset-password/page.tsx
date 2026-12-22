import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ResetPasswordForm } from "@/modules/auth/components/password-reset-forms";
import { AuthLink } from "../auth-links";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth");
  return { title: t("resetTitle"), robots: { index: false } };
}

export default async function ResetPasswordPage() {
  const t = await getTranslations("Auth");

  return (
    <>
      <div className="grid gap-3">
        <h1 className="text-4xl">{t("resetTitle")}</h1>
        <p className="text-muted-foreground">{t("resetText")}</p>
      </div>
      <ResetPasswordForm />
      <p className="text-sm">
        <AuthLink pathname="/login">{t("toLogin")}</AuthLink>
      </p>
    </>
  );
}
