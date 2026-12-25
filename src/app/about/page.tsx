import type { Metadata } from "next";
import Link from "next/link";
import { BackButton } from "@/components/layout/BackButton";
import { getStoreSettings } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "Discover IZZA Womenswear in Salem — Love Yourself, Everyday. Kurtis, Suits, Western Wear & Tailored Bottoms.",
};

export default async function AboutPage() {
  const settings = await getStoreSettings();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="mb-5">
        <BackButton fallbackHref="/" label="Back" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
        {settings.tagline}
      </p>
      <h1 className="mt-1 font-display text-4xl font-medium text-ink sm:text-5xl">
        Effortless womenswear from Salem to everywhere.
      </h1>
      <p className="mt-4 text-base leading-relaxed text-muted">
        Located at {settings.store_address}, IZZA brings together thoughtfully curated ethnic and contemporary womenswear—from crisp side-cut and umbrella-cut kurtis, 2-piece and 3-piece sets, and unstitched chudidhar materials to modern western tops, co-ord sets, maxi dresses, and everyday bottom wear.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-6 border-y border-border py-8 sm:grid-cols-3">
        <div>
          <h2 className="font-display text-2xl text-ink">Kurtis &amp; Suits</h2>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Side-cut kurtis, flared umbrella-cut kurtis, 2-piece &amp; 3-piece sets, and unstitched chudidhar/salwar materials.
          </p>
        </div>
        <div>
          <h2 className="font-display text-2xl text-ink">Western &amp; Casual</h2>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Tailored western tops, relaxed co-ord sets, and flowing maxi dresses built for comfort and confidence.
          </p>
        </div>
        <div>
          <h2 className="font-display text-2xl text-ink">Bottom Wear</h2>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Palazzo pants, patiyala pants, straight pants, leggings, jeggings, and stretch jeans designed for a flawless fit.
          </p>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/shop"
          className="inline-flex min-h-[48px] items-center bg-ink px-8 text-xs font-semibold uppercase tracking-[0.16em] text-white"
        >
          Shop Now
        </Link>
        <Link
          href="/contact"
          className="inline-flex min-h-[48px] items-center border border-ink/30 px-7 text-xs font-semibold uppercase tracking-[0.16em] text-ink"
        >
          Visit Salem Store
        </Link>
      </div>
    </div>
  );
}
