import { getCurrentSession } from "@/lib/auth";
import { getActiveCategories, getStoreSettings } from "@/lib/catalog";
import { NavbarClient } from "./NavbarClient";

export async function Navbar() {
  const [categories, settings, session] = await Promise.all([
    getActiveCategories(),
    getStoreSettings(),
    getCurrentSession(),
  ]);

  return (
    <NavbarClient
      categories={categories}
      announcementText={settings.announcement_text}
      storeName={settings.store_name}
      user={
        session
          ? {
              email: session.email,
              fullName: session.profile?.full_name || null,
              isAdmin: session.profile?.role === "admin",
            }
          : null
      }
    />
  );
}
