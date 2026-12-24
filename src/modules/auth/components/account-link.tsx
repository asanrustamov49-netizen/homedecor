import { UserRound } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { IconLink } from "@/components/layout/icon-link";
import { getCurrentUser } from "@/lib/auth/session";
import { ViewerSync } from "./viewer-sync";

export async function AccountLink() {
  const [t, user] = await Promise.all([
    getTranslations("Header"),
    getCurrentUser(),
  ]);

  return (
    <>
      <ViewerSync isSignedIn={user !== null} />
      <IconLink
        href={user ? "/account" : "/login"}
        caption={user ? t("accountShort") : t("login")}
        label={user ? t("account") : undefined}
        withChildren
        prefetchOnIntent
        icon={UserRound}
      />
    </>
  );
}
