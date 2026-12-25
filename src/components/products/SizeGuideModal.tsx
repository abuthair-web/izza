"use client";

import { useEffect } from "react";
import { Ruler, X } from "lucide-react";

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const SIZE_ROWS = [
  { size: "XS", bust: '32–33"', waist: '24–25"', hip: '34–35"', uk: "6" },
  { size: "S", bust: '34–35"', waist: '26–27"', hip: '36–37"', uk: "8" },
  { size: "M", bust: '36–37"', waist: '28–29"', hip: '38–39"', uk: "10" },
  { size: "L", bust: '38–40"', waist: '30–32"', hip: '40–42"', uk: "12" },
  { size: "XL", bust: '41–43"', waist: '33–35"', hip: '43–45"', uk: "14" },
];

export function SizeGuideModal({ open, onClose }: SizeGuideModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="IZZA Womenswear Size Guide"
    >
      <button
        type="button"
        aria-label="Close size guide"
        onClick={onClose}
        className="fixed inset-0 bg-ink/45"
      />
      <div className="relative z-10 w-full max-w-xl bg-surface p-6 shadow-2xl sm:p-8">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div className="flex items-center gap-2">
            <Ruler className="h-5 w-5 text-accent" aria-hidden="true" />
            <h2 className="font-display text-2xl font-medium text-ink">
              Womenswear Size Guide
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="flex h-11 w-11 items-center justify-center text-ink hover:bg-stone"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 text-xs text-muted">
          Body measurements in inches. If you fall between two sizes, we recommend sizing up for tailored styles and sizing down for relaxed linen silhouettes.
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border text-[11px] uppercase tracking-[0.12em] text-muted">
                <th className="py-2.5 pr-4 font-semibold">Size</th>
                <th className="py-2.5 pr-4 font-semibold">UK</th>
                <th className="py-2.5 pr-4 font-semibold">Bust</th>
                <th className="py-2.5 pr-4 font-semibold">Waist</th>
                <th className="py-2.5 font-semibold">Hip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border tabular-nums text-ink">
              {SIZE_ROWS.map((r) => (
                <tr key={r.size}>
                  <td className="py-3 pr-4 font-semibold">{r.size}</td>
                  <td className="py-3 pr-4 text-muted">{r.uk}</td>
                  <td className="py-3 pr-4">{r.bust}</td>
                  <td className="py-3 pr-4">{r.waist}</td>
                  <td className="py-3">{r.hip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
