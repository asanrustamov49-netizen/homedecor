import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ForgotPasswordForm } from "@/modules/auth/components/password-reset-forms";
import { AuthLink } from "../auth-links";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth");
  return { title: t("forgotTitle"), robots: { index: false } };
}

export default async function ForgotPasswordPage() {
  const t = await getTranslations("Auth");

  return (
    <>
      <div className="grid gap-3">
        <h1 className="text-4xl">{t("forgotTitle")}</h1>
        <p className="text-muted-foreground">{t("forgotText")}</p>
      </div>
      <ForgotPasswordForm />
      <p className="text-sm">
        <AuthLink pathname="/login">{t("toLogin")}</AuthLink>
      </p>
    </>
  );
}
