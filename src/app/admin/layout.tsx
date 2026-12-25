import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  FolderKanban,
  LayoutDashboard,
  Package,
  Settings,
  ShoppingBag,
  Store,
  TicketPercent,
} from "lucide-react";
import { AdminSignOutButton } from "@/components/admin/AdminSignOutButton";
import { BackButton } from "@/components/layout/BackButton";
import { getCurrentSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

const ADMIN_LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderKanban },
  { href: "/admin/coupons", label: "Coupons", icon: TicketPercent },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login?next=/admin");
  }
  if (session.profile?.role !== "admin") {
    redirect("/");
  }

  return (
    <div className="min-h-[80vh] bg-canvas">
      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        {/* Admin Navigation: horizontal scrollable bar on mobile, sidebar on desktop */}
        <aside
          aria-label="Admin navigation"
          className="border-b border-border bg-surface lg:min-h-[80vh] lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-4 lg:px-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
                Admin Console
              </p>
              <p className="text-sm font-medium text-ink">
                {session.profile?.full_name || session.email}
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink lg:hidden"
            >
              <Store className="h-4 w-4" aria-hidden="true" />
              <span>Store</span>
            </Link>
          </div>

          <nav className="flex overflow-x-auto px-3 py-2 lg:flex-col lg:gap-1 lg:p-4">
            {ADMIN_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex min-h-[44px] shrink-0 items-center gap-2.5 px-3 text-xs font-medium uppercase tracking-[0.12em] text-ink hover:bg-stone"
                >
                  <Icon className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <Link
              href="/"
              className="hidden lg:mt-4 lg:flex min-h-[44px] items-center gap-2.5 border-t border-border px-3 pt-4 text-xs font-medium uppercase tracking-[0.12em] text-muted hover:text-ink"
            >
              <Store className="h-4 w-4" aria-hidden="true" />
              <span>View Storefront</span>
            </Link>
            <div className="hidden lg:block pt-1">
              <AdminSignOutButton />
            </div>
          </nav>
        </aside>

        <div className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mb-4 flex items-center justify-between gap-3">
            <BackButton fallbackHref="/admin" label="Back" />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
