import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { RegisterForm } from "@/modules/auth/components/credentials-form";
import { DemoLogin } from "@/modules/auth/components/demo-login";
import { isDemoLoginEnabled } from "@/modules/auth/demo";
import { AuthLink, getNextPath } from "../auth-links";
import { FormSkeleton } from "../form-skeleton";

type RegisterPageProps = PageProps<"/[locale]/register">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth");
  return { title: t("registerTitle"), robots: { index: false } };
}

async function RegisterContent({ searchParams }: RegisterPageProps) {
  const [t, nextPath] = await Promise.all([
    getTranslations("Auth"),
    getNextPath(searchParams),
  ]);

  return (
    <>
      {isDemoLoginEnabled() && <DemoLogin nextPath={nextPath} />}
      <RegisterForm nextPath={nextPath} />
      <div className="grid justify-items-start text-sm">
        <AuthLink pathname="/login" nextPath={nextPath}>
          {t("toLogin")}
        </AuthLink>
      </div>
    </>
  );
}

export default async function RegisterPage(props: RegisterPageProps) {
  const t = await getTranslations("Auth");

  return (
    <>
      <h1 className="text-3xl">{t("registerTitle")}</h1>
      <Suspense fallback={<FormSkeleton fields={3} />}>
        <RegisterContent {...props} />
      </Suspense>
    </>
  );
}
