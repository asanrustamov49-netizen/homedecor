import { getTranslations } from "next-intl/server";
import { Suspense, type ReactNode } from "react";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { Logo } from "@/components/layout/logo";
import { Photo } from "@/components/shared/photo";

const PHOTO =
  "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?fm=jpg&q=80&w=1600&h=1200&fit=crop";

/** Sign-in pages have no shop header and footer, so nothing distracts. */
export default async function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  const t = await getTranslations("Auth");

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <aside className="hidden grid-rows-[auto_1fr] gap-12 overflow-hidden bg-primary px-12 pt-16 text-primary-foreground lg:grid xl:px-20">
        <div className="grid max-w-lg gap-4">
          <p className="font-display text-4xl leading-tight font-semibold tracking-tight text-balance xl:text-5xl">
            {t("asideTitle")}
          </p>
          <p className="text-lg">{t("asideText")}</p>
        </div>
        <div className="relative min-h-80 overflow-hidden rounded-t-full bg-footer">
          <Photo src={PHOTO} alt="" sizes="(min-width: 1024px) 45vw, 1px" />
        </div>
      </aside>
      <div className="grid grid-rows-[auto_1fr] px-5 pb-12 sm:px-10">
        <header className="flex min-h-18 items-center justify-between">
          <Logo />
          <Suspense fallback={<div className="h-11 w-22" />}>
            <LanguageSwitcher />
          </Suspense>
        </header>
        <main
          id="content"
          className="mx-auto grid w-full max-w-md content-center gap-8 py-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
