import type { Metadata } from "next";
import { NextIntlClientProvider, type Messages } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { Geist, Geologica } from "next/font/google";
import { HintLayer } from "@/components/shared/hint-layer";
import { siteConfig } from "@/config/site";
import { routing } from "@/lib/i18n/routing";
import { Providers } from "./providers";
import "@/styles/tailwind.css";
import "../globals.scss";
import "@/styles/controls.scss";
import "@/styles/hints.scss";
import "@/styles/transitions.scss";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
});

const geologica = Geologica({
  variable: "--font-geologica",
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
});

const SERVER_TEXTS = ["Admin", "Footer", "Home", "Metadata", "Pagination"];

/**
 * Every page carries the texts of its client components. The listed ones are
 * read only on the server, and the admin layout adds its own.
 */
function forClient(messages: Messages): Partial<Messages> {
  return Object.fromEntries(
    Object.entries(messages).filter(([name]) => !SERVER_TEXTS.includes(name)),
  );
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");

  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: t("title"), template: `%s — ${siteConfig.name}` },
    description: t("description"),
    openGraph: {
      siteName: siteConfig.name,
      type: "website",
      images: "/images/og.png",
    },
    icons: { icon: "/icons/logo-mark.svg" },
  };
}

export default async function RootLayout({
  children,
}: LayoutProps<"/[locale]">) {
  const [locale, messages] = await Promise.all([getLocale(), getMessages()]);

  return (
    <html
      lang={locale}
      // Smooth for links inside a page, still instant between pages.
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geologica.variable}`}
    >
      <body>
        <NextIntlClientProvider messages={forClient(messages)}>
          <Providers>
            {children}
            <HintLayer />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
