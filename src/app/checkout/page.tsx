import type { Metadata } from "next";
import type { Address } from "@/types/commerce";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
import { getCurrentSession } from "@/lib/auth";
import { getStoreSettings } from "@/lib/catalog";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const [settings, session] = await Promise.all([
    getStoreSettings(),
    getCurrentSession(),
  ]);

  let savedAddresses: Address[] = [];
  if (session?.userId && hasSupabasePublicEnv()) {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("addresses")
      .select("*")
      .eq("user_id", session.userId)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false });
    savedAddresses = (data ?? []) as Address[];
  }

  return (
    <CheckoutClient
      settings={settings}
      userEmail={session?.email ?? null}
      userName={session?.profile?.full_name ?? null}
      userPhone={session?.profile?.phone ?? null}
      savedAddresses={savedAddresses}
    />
  );
}
