import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { AreaSidebarLinks } from "@/components/layout/area-sidebar";
import { requireRole } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

const ADMIN_LINKS = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/vendors", label: "Vendors" },
  { href: "/admin/reports", label: "Reports & Stats" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireRole(["ADMIN"], "/admin");

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          <aside className="shrink-0 space-y-4 lg:w-64">
            <div className="space-y-3 rounded-card border border-brand-200 bg-surface p-5 shadow-card">
              <div>
                <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
                  Admin Console
                </p>
                <p className="mt-0.5 truncate font-bold text-ink">{user.name}</p>
                <p className="truncate text-xs text-ink-subtle">{user.email}</p>
              </div>
              <Badge variant="default">ADMIN</Badge>
            </div>

            <div className="rounded-card border border-subtle bg-surface p-3 shadow-card">
              <AreaSidebarLinks items={ADMIN_LINKS} />
            </div>
          </aside>

          <main id="main-content" className="min-w-0 flex-1">
            {children}
          </main>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
