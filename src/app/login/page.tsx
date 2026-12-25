import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginClient } from "@/components/auth/LoginClient";

export const metadata: Metadata = {
  title: "Sign In",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-md px-4 py-16 h-96" />}>
      <LoginClient />
    </Suspense>
  );
}
