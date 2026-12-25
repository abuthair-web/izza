"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyOrderNumberButton({
  orderNumber,
}: {
  orderNumber: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(orderNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission denial
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy order number ${orderNumber}`}
      className="inline-flex min-h-[40px] items-center gap-1.5 border border-border bg-surface px-3 text-xs font-medium text-ink hover:border-ink"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}
