import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
        404 — Not Found
      </p>
      <h1 className="mt-2 font-display text-4xl font-medium text-ink">
        This piece is no longer available
      </h1>
      <p className="mt-3 text-sm text-muted">
        The item you requested could not be found or may have moved to a new seasonal edit.
      </p>
      <Link
        href="/shop"
        className="mt-7 inline-flex min-h-[48px] items-center bg-ink px-8 text-xs font-semibold uppercase tracking-[0.16em] text-white"
      >
        Explore Womenswear
      </Link>
    </div>
  );
}
