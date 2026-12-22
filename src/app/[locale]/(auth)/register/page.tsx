import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { RegisterForm } from "@/modules/auth/components/credentials-form";
import { AuthLink, getNextPath } from "../auth-links";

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
      <RegisterForm nextPath={nextPath} />
      <div className="grid justify-items-start gap-2 text-sm">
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
      <h1 className="text-4xl">{t("registerTitle")}</h1>
      <Suspense fallback={<Skeleton className="h-72" />}>
        <RegisterContent {...props} />
      </Suspense>
    </>
  );
}
