"use client";

import { Printer } from "lucide-react";

export function PrintReceiptButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-ink/30 bg-surface px-6 text-xs font-semibold uppercase tracking-[0.14em] text-ink hover:border-ink print:hidden"
    >
      <Printer className="h-4 w-4" aria-hidden="true" />
      <span>Print Receipt</span>
    </button>
  );
}
