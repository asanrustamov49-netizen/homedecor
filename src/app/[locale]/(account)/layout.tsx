import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { AccountCard } from "@/modules/account/components/account-card";
import { AccountNav } from "@/modules/account/components/account-nav";
import { SiteShell } from "../site-shell";

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SiteShell>
      {/* Up to the footer, without its usual gap. */}
      <div className="-mb-24 bg-secondary pb-10">
        <div className="page-container grid min-h-[70dvh] grid-cols-1 content-start items-start gap-6 py-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8 lg:py-10">
          <Suspense fallback={<Skeleton className="h-39 rounded-lg lg:h-86" />}>
            <AccountCard>
              <AccountNav />
            </AccountCard>
          </Suspense>
          <Suspense fallback={<Skeleton className="h-96 rounded-lg" />}>
            {children}
          </Suspense>
        </div>
      </div>
    </SiteShell>
  );
}
