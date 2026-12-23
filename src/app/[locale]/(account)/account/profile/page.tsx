import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { requirePageUser } from "@/lib/auth/access";
import { Link } from "@/lib/i18n/navigation";
import { AccountPanel } from "@/modules/account/components/account-panel";
import { ProfileForm } from "@/modules/account/components/profile-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account");
  return { title: t("profile"), robots: { index: false } };
}

export default async function ProfilePage() {
  const [t, user] = await Promise.all([
    getTranslations("Account"),
    requirePageUser("/account/profile"),
  ]);

  return (
    <div className="grid grid-cols-1 content-start gap-6">
      <h1 className="text-3xl">{t("profile")}</h1>
      <AccountPanel title={t("contacts")}>
        <p className="mb-5 text-muted-foreground">{t("contactsText")}</p>
        <ProfileForm user={user} />
      </AccountPanel>
      <AccountPanel title={t("password")}>
        <p className="mb-4 text-muted-foreground">{t("passwordText")}</p>
        <Button asChild variant="outline">
          <Link href="/forgot-password">{t("changePassword")}</Link>
        </Button>
      </AccountPanel>
    </div>
  );
}
