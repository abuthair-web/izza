import { cookies } from "next/headers";
import type { Profile } from "@/types/commerce";
import { hasSupabaseAdminEnv, hasSupabasePublicEnv } from "./supabase/env";
import { createServerSupabaseClient } from "./supabase/server";
import { createAdminSupabaseClient } from "./supabase/admin";

export interface AuthenticatedSession {
  userId: string;
  email: string | null;
  profile: Profile | null;
}

export async function getCurrentSession(): Promise<AuthenticatedSession | null> {
  if (!hasSupabasePublicEnv()) return null;

  try {
    // Fast-path: skip Supabase Auth network roundtrip when guest has no auth cookie
    const cookieStore = await cookies();
    const hasAuthCookie = cookieStore
      .getAll()
      .some((c) => c.name.includes("auth-token"));
    if (!hasAuthCookie) return null;

    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) return null;

    const rlsRes = await supabase
      .from("profiles")
      .select("id, email, full_name, phone, role, created_at")
      .eq("id", user.id)
      .maybeSingle<Profile>();

    let profile = rlsRes.data;

    if (!profile && hasSupabaseAdminEnv()) {
      const admin = createAdminSupabaseClient();
      const adminRes = await admin
        .from("profiles")
        .select("id, email, full_name, phone, role, created_at")
        .eq("id", user.id)
        .maybeSingle<Profile>();
      profile = adminRes.data;

      if (!profile && (rlsRes.error || adminRes.error)) {
        console.warn(
          "[auth] Profile read failed:",
          rlsRes.error?.message || adminRes.error?.message
        );
      }
    }

    return {
      userId: user.id,
      email: user.email ?? null,
      profile: profile ?? null,
    };
  } catch (err) {
    console.warn("[auth] Unexpected session error:", err);
    return null;
  }
}

export async function requireAdminSession(): Promise<AuthenticatedSession> {
  const session = await getCurrentSession();
  if (!session) {
    throw new Error("UNAUTHENTICATED");
  }
  if (session.profile?.role !== "admin") {
    throw new Error("FORBIDDEN");
  }
  return session;
}
