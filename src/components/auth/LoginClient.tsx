"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { BackButton } from "@/components/layout/BackButton";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export function LoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createBrowserSupabaseClient();
      const { data, error: signInErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInErr) {
        setError(signInErr.message);
        setLoading(false);
        return;
      }

      if (data.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .maybeSingle<{ role: string }>();

        if (profile && profile.role !== "admin") {
          await supabase.auth.signOut();
          setError("Access restricted: only store administrators can sign in here.");
          setLoading(false);
          return;
        }
      }

      router.push(nextPath.startsWith("/admin") ? nextPath : "/admin");
      router.refresh();
    } catch {
      setError("Authentication failed. Confirm Supabase credentials are set.");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:py-16">
      <div className="mb-4">
        <BackButton fallbackHref="/" label="Back to Store" />
      </div>
      <div className="rounded-2xl border border-border bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>IZZA Store Administration</span>
        </div>
        <h1 className="mt-2 font-display text-3xl font-medium text-ink">
          Admin Sign In
        </h1>
        <p className="mt-1.5 text-xs text-muted">
          Authorized store administrators only. Customers can shop and check out directly without an account.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-semibold text-ink"
            >
              Admin Email
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 h-12 w-full border border-border bg-canvas px-3.5 text-base text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-xs font-semibold text-ink"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                minLength={6}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 w-full border border-border bg-canvas pl-3.5 pr-12 text-base text-ink focus:border-ink focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-1 top-1 flex h-10 w-10 items-center justify-center text-muted hover:text-ink"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-danger">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[48px] w-full items-center justify-center bg-ink text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-accent disabled:opacity-45"
          >
            {loading ? "Signing in..." : "Sign In to Admin"}
          </button>
        </form>

        <div className="mt-6 border-t border-border pt-4 text-center text-xs text-muted">
          <Link
            href="/"
            className="font-medium text-ink underline underline-offset-4 hover:text-accent"
          >
            Back to IZZA Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
