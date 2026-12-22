import { SiteShell } from "../site-shell";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SiteShell>
      <div className="page-container py-12 lg:py-20">
        <div className="mx-auto grid max-w-md gap-8">{children}</div>
      </div>
    </SiteShell>
  );
}
