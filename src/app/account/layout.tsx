import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { AreaSidebarLinks } from "@/components/layout/area-sidebar";
import { requireAuth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

const ACCOUNT_LINKS = [
  { href: "/account", label: "Overview", exact: true },
  { href: "/account/orders", label: "My Orders" },
  { href: "/account/wishlist", label: "Wishlist" },
];

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAuth("/account");

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          <aside className="shrink-0 space-y-4 lg:w-64">
            <div className="space-y-3 rounded-card border border-subtle bg-surface p-5 shadow-card">
              <div>
                <p className="text-xs font-semibold tracking-wider text-ink-subtle uppercase">
                  Buyer Account
                </p>
                <p className="mt-0.5 truncate font-bold text-ink">{user.name}</p>
                <p className="truncate text-xs text-ink-subtle">{user.email}</p>
              </div>
              <Badge variant="default">{user.role}</Badge>
            </div>

            <div className="rounded-card border border-subtle bg-surface p-3 shadow-card">
              <AreaSidebarLinks items={ACCOUNT_LINKS} />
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
