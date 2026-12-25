import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";
import { getStoreSettings } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getStoreSettings();
  return <AdminSettingsClient initialSettings={settings} />;
}
