import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { getAlternates } from "@/lib/i18n/alternates";
import { INFO_CONTENT, type InfoPageName } from "../content";

export async function getInfoMetadata(name: InfoPageName): Promise<Metadata> {
  const locale = await getLocale();
  const { title, intro } = INFO_CONTENT[name][locale];
  return {
    title,
    description: intro,
    alternates: getAlternates(locale, `/${name}`),
  };
}

type InfoPageProps = { name: InfoPageName; children?: ReactNode };

export async function InfoPage({ name, children }: InfoPageProps) {
  const { title, intro, sections } = INFO_CONTENT[name][await getLocale()];

  return (
    <article className="page-container py-10 lg:py-14">
      <div className="grid max-w-2xl gap-10">
        <header>
          <h1 className="text-4xl lg:text-5xl">{title}</h1>
          <p className="mt-5 text-lg">{intro}</p>
        </header>
        {children}
        {sections.map((section) => (
          <section key={section.title} className="grid gap-3">
            <h2 className="text-2xl">{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}
