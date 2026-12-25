import type { Metadata } from "next";
import Link from "next/link";
import { BackButton } from "@/components/layout/BackButton";

export const metadata: Metadata = {
  title: "Womenswear Size Guide",
  description:
    "IZZA body measurements and fit guidance for women's dresses, co-ord sets, kurtas, tops, and trousers.",
};

const ROWS = [
  { size: "XS", uk: "6", bust: '32–33"', waist: '24–25"', hip: '34–35"' },
  { size: "S", uk: "8", bust: '34–35"', waist: '26–27"', hip: '36–37"' },
  { size: "M", uk: "10", bust: '36–37"', waist: '28–29"', hip: '38–39"' },
  { size: "L", uk: "12", bust: '38–40"', waist: '30–32"', hip: '40–42"' },
  { size: "XL", uk: "14", bust: '41–43"', waist: '33–35"', hip: '43–45"' },
];

export default function SizeGuidePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="mb-5">
        <BackButton fallbackHref="/shop" label="Back" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
        Fit & Sizing
      </p>
      <h1 className="mt-1 font-display text-4xl font-medium text-ink">
        IZZA Womenswear Size Guide
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        All measurements below indicate body measurements in inches. Natural linen and handloom Chanderi fabrics carry slight ease for breathability and drape.
      </p>

      <div className="mt-8 overflow-x-auto border border-border bg-surface p-4 sm:p-6">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-[0.14em] text-muted">
              <th className="py-3 pr-4">Size</th>
              <th className="py-3 pr-4">UK Equivalent</th>
              <th className="py-3 pr-4">Bust</th>
              <th className="py-3 pr-4">Waist</th>
              <th className="py-3">Hip</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border tabular-nums text-ink">
            {ROWS.map((row) => (
              <tr key={row.size}>
                <td className="py-3.5 pr-4 font-semibold">{row.size}</td>
                <td className="py-3.5 pr-4 text-muted">{row.uk}</td>
                <td className="py-3.5 pr-4">{row.bust}</td>
                <td className="py-3.5 pr-4">{row.waist}</td>
                <td className="py-3.5">{row.hip}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 border border-border bg-surface p-6 text-sm sm:grid-cols-3">
        <div>
          <h2 className="font-semibold text-ink">Bust</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Measure horizontally around the fullest part of your bust keeping the tape level.
          </p>
        </div>
        <div>
          <h2 className="font-semibold text-ink">Natural Waist</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Measure around the narrowest part of your torso, typically just above the navel.
          </p>
        </div>
        <div>
          <h2 className="font-semibold text-ink">Hip</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Stand with feet together and measure around the fullest circumference of your hips.
          </p>
        </div>
      </div>

      <div className="mt-8">
        <Link
          href="/shop"
          className="inline-flex min-h-[46px] items-center bg-ink px-7 text-xs font-semibold uppercase tracking-[0.16em] text-white"
        >
          Shop the Collection
        </Link>
      </div>
    </div>
  );
}
