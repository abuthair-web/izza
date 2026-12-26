"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface BackButtonProps {
  fallbackHref?: string;
  label?: string;
  className?: string;
}

export function BackButton({
  fallbackHref = "/",
  label = "Back",
  className = "",
}: BackButtonProps) {
  const router = useRouter();

  const handleBack = () => {
    if (typeof window !== "undefined") {
      const sameOriginReferrer =
        document.referrer &&
        document.referrer.startsWith(window.location.origin);
      if (window.history.length > 1 && sameOriginReferrer) {
        router.back();
        return;
      }
    }
    router.push(fallbackHref);
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label={label}
      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-border bg-surface px-4 text-xs font-semibold text-ink shadow-xs transition-colors hover:border-accent hover:bg-tint-rose hover:text-accent ${className}`}
    >
      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
