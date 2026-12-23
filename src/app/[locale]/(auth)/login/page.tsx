import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { LoginForm } from "@/modules/auth/components/credentials-form";
import { DemoLogin } from "@/modules/auth/components/demo-login";
import { isDemoLoginEnabled } from "@/modules/auth/demo";
import { AuthLink, getNextPath } from "../auth-links";
import { FormSkeleton } from "../form-skeleton";

type LoginPageProps = PageProps<"/[locale]/login">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth");
  return { title: t("loginTitle"), robots: { index: false } };
}

async function LoginContent({ searchParams }: LoginPageProps) {
  const [t, nextPath] = await Promise.all([
    getTranslations("Auth"),
    getNextPath(searchParams),
  ]);

  return (
    <>
      {isDemoLoginEnabled() && <DemoLogin nextPath={nextPath} />}
      <LoginForm nextPath={nextPath} />
      <div className="grid justify-items-start text-sm">
        <AuthLink pathname="/register" nextPath={nextPath}>
          {t("toRegister")}
        </AuthLink>
        <AuthLink pathname="/forgot-password">{t("toForgot")}</AuthLink>
      </div>
    </>
  );
}

export default async function LoginPage(props: LoginPageProps) {
  const t = await getTranslations("Auth");

  return (
    <>
      <h1 className="text-3xl">{t("loginTitle")}</h1>
      <Suspense fallback={<FormSkeleton fields={2} />}>
        <LoginContent {...props} />
      </Suspense>
    </>
  );
}
