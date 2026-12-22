import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { AccountNav } from "@/modules/account/components/account-nav";
import { SiteShell } from "../site-shell";

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SiteShell>
      <div className="page-container grid gap-8 py-10 lg:grid-cols-[14rem_1fr] lg:gap-16 lg:py-14">
        <Suspense fallback={<Skeleton className="h-11 lg:h-36" />}>
          <AccountNav />
        </Suspense>
        <Suspense fallback={<Skeleton className="h-96" />}>{children}</Suspense>
      </div>
    </SiteShell>
  );
}
