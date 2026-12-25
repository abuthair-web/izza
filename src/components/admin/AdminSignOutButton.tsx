"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export function AdminSignOutButton() {
  const router = useRouter();

  const handleSignOut = async () => {
    const supabase = createBrowserSupabaseClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={handleSignOut}
      className="flex min-h-[44px] w-full items-center gap-2.5 px-3 text-xs font-medium uppercase tracking-[0.12em] text-danger hover:bg-stone"
    >
      <LogOut className="h-4 w-4" aria-hidden="true" />
      <span>Sign Out</span>
    </button>
  );
}
