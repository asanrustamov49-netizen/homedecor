import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { Link } from "@/lib/i18n/navigation";
import { getInfoMetadata, InfoPage } from "@/modules/info/components/info-page";

export const generateMetadata = () => getInfoMetadata("about");

export default function AboutPage() {
  const t = useTranslations("About");

  return (
    <InfoPage name="about">
      <div className="flex flex-wrap gap-3">
        <Button asChild variant="main">
          <Link href="/login">{t("demo")}</Link>
        </Button>
        <Button asChild variant="outline">
          <a href={siteConfig.repository} target="_blank" rel="noreferrer">
            {t("code")}
          </a>
        </Button>
      </div>
    </InfoPage>
  );
}
