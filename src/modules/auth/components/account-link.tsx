import { UserRound } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth/session";
import { Link } from "@/lib/i18n/navigation";

export async function AccountLink() {
  const [t, user] = await Promise.all([
    getTranslations("Header"),
    getCurrentUser(),
  ]);

  return (
    <Button asChild variant="ghost" size="icon">
      <Link
        href={user ? "/account" : "/login"}
        aria-label={user ? t("account") : t("login")}
      >
        <UserRound aria-hidden className="size-5" strokeWidth={1.5} />
      </Link>
    </Button>
  );
}
