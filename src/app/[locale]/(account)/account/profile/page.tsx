import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { requirePageUser } from "@/lib/auth/access";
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
    <div className="grid content-start gap-8">
      <h1 className="text-4xl">{t("profile")}</h1>
      <ProfileForm user={user} />
    </div>
  );
}
