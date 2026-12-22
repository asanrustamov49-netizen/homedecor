import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { requirePageUser } from "@/lib/auth/access";
import { Link } from "@/lib/i18n/navigation";
import { LogoutButton } from "@/modules/auth/components/logout-button";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account");
  return { title: t("title"), robots: { index: false } };
}

export default async function AccountPage() {
  const [t, user] = await Promise.all([
    getTranslations("Account"),
    requirePageUser("/account"),
  ]);

  return (
    <div className="grid content-start justify-items-start gap-6">
      <h1 className="text-4xl">{user.name}</h1>
      <p className="text-muted-foreground">{user.email}</p>
      {user.role === "admin" && (
        <Button asChild>
          <Link href="/admin">{t("admin")}</Link>
        </Button>
      )}
      <LogoutButton />
    </div>
  );
}
