import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { LoginForm } from "@/modules/auth/components/credentials-form";
import { AuthLink, getNextPath } from "../auth-links";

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
      <LoginForm nextPath={nextPath} />
      <div className="grid justify-items-start gap-2 text-sm">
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
      <h1 className="text-4xl">{t("loginTitle")}</h1>
      <Suspense fallback={<Skeleton className="h-72" />}>
        <LoginContent {...props} />
      </Suspense>
    </>
  );
}
