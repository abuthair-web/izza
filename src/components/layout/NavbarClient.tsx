"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Search, ShoppingBag, ShieldCheck, X } from "lucide-react";
import type { Category } from "@/types/commerce";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/pricing";

interface SuggestionItem {
  id: string;
  title: string;
  slug: string;
  base_price_paise: number;
  image_url: string;
}

interface NavbarClientProps {
  categories: Category[];
  announcementText: string;
  storeName: string;
  user: {
    email: string | null;
    fullName: string | null;
    isAdmin: boolean;
  } | null;
}

export function NavbarClient({
  categories,
  announcementText,
  storeName,
  user,
}: NavbarClientProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { cart, openDrawer } = useCart();

  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const [mobileSearchPath, setMobileSearchPath] = useState<string | null>(null);
  const [desktopSearchPath, setDesktopSearchPath] = useState<string | null>(null);
  const mobileMenuOpen = mobileMenuPath === pathname;
  const mobileSearchOpen = mobileSearchPath === pathname;
  const desktopSearchOpen = desktopSearchPath === pathname;
  const setMobileMenuOpen = (open: boolean) => setMobileMenuPath(open ? pathname : null);
  const setMobileSearchOpen = (open: boolean) => setMobileSearchPath(open ? pathname : null);
  const setDesktopSearchOpen = (open: boolean) => setDesktopSearchPath(open ? pathname : null);

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [searching, setSearching] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/products/search?q=${encodeURIComponent(trimmed)}`,
          { cache: "no-store" }
        );
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.items ?? []);
        }
      } catch {
        // Ignore transient search suggestions failure; GET /search still works.
      } finally {
        setSearching(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setDesktopSearchPath(null);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const displayCount = cart.item_count > 99 ? "99+" : String(cart.item_count);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setDesktopSearchOpen(false);
    setMobileSearchOpen(false);
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/shop");
  };

  const showAnnouncement =
    Boolean(announcementText) &&
    !announcementText.includes("Salem Flagship") &&
    !announcementText.includes("GST-Inclusive Pricing & Razorpay Checkout");

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur-sm">
      <div className="izza-brand-line h-[2px] w-full" aria-hidden="true" />
      {showAnnouncement && (
        <div className="bg-ink px-3 py-1.5 text-center text-[11px] font-medium tracking-[0.06em] text-canvas sm:px-4">
          {announcementText}
        </div>
      )}

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-[74px] sm:px-6 lg:px-8">
        {/* Mobile menu trigger */}
        <div className="flex items-center lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-tint-rose hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* IZZA Brand Logo */}
        <Link
          href="/"
          aria-label={`${storeName} — Home`}
          className="flex items-center py-1 transition-opacity hover:opacity-85"
        >
          <Image
            src="/images/izza-logo.png"
            alt="IZZA — Love Yourself, Everyday."
            width={130}
            height={100}
            priority
            className="h-11 w-auto object-contain sm:h-12"
          />
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex lg:items-center lg:gap-1.5"
        >
          <Link
            href="/shop"
            aria-current={pathname === "/shop" ? "page" : undefined}
            className={`rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors ${
              pathname === "/shop"
                ? "bg-tint-rose text-accent font-semibold"
                : "text-muted hover:bg-tint-rose/70 hover:text-accent"
            }`}
          >
            Shop All
          </Link>
          {categories.map((cat, idx) => {
            const href = `/categories/${cat.slug}`;
            const active = pathname === href;
            const hoverTone = [
              "hover:bg-tint-plum/80 hover:text-plum",
              "hover:bg-tint-teal/90 hover:text-teal",
              "hover:bg-tint-rose/80 hover:text-accent",
            ][idx % 3];
            const activeTone = [
              "bg-tint-plum text-plum font-semibold",
              "bg-tint-teal text-teal font-semibold",
              "bg-tint-rose text-accent font-semibold",
            ][idx % 3];
            return (
              <Link
                key={cat.id}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3.5 py-2 text-[13px] transition-colors ${
                  active ? activeTone : `font-medium text-muted ${hoverTone}`
                }`}
              >
                {cat.name}
              </Link>
            );
          })}
          <Link
            href="/track"
            aria-current={pathname === "/track" ? "page" : undefined}
            className={`rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors ${
              pathname === "/track"
                ? "bg-tint-teal text-teal font-semibold"
                : "text-muted hover:bg-tint-teal/80 hover:text-teal"
            }`}
          >
            Track Order
          </Link>
          <Link
            href="/size-guide"
            aria-current={pathname === "/size-guide" ? "page" : undefined}
            className={`rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors ${
              pathname === "/size-guide"
                ? "bg-tint-gold text-gold font-semibold"
                : "text-muted hover:bg-tint-gold/80 hover:text-gold"
            }`}
          >
            Size Guide
          </Link>
        </nav>

        {/* Right utility actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Desktop search */}
          <div ref={searchContainerRef} className="relative hidden lg:block">
            <form
              role="search"
              method="get"
              action="/search"
              onSubmit={handleSearchSubmit}
              className="flex items-center rounded-full border border-border bg-tint-rose/40 pl-3.5 pr-1 transition-colors focus-within:border-accent focus-within:bg-surface"
            >
              <label htmlFor="desktop-search-input" className="sr-only">
                Search IZZA womenswear
              </label>
              <input
                id="desktop-search-input"
                type="search"
                name="q"
                value={query}
                onFocus={() => setDesktopSearchOpen(true)}
                onChange={(e) => {
                  const val = e.target.value;
                  setQuery(val);
                  if (val.trim().length < 2) setSuggestions([]);
                  setDesktopSearchOpen(true);
                }}
                placeholder="Search kurtis, tops…"
                className="h-9 w-40 bg-transparent pr-1 text-xs text-ink placeholder:text-muted focus:w-52 focus:outline-none transition-[width]"
              />
              <button
                type="submit"
                aria-label="Search products"
                className="flex h-8 w-8 items-center justify-center rounded-full text-ink transition-colors hover:bg-tint-rose hover:text-accent"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            {desktopSearchOpen && query.trim().length >= 2 && (
              <div className="absolute right-0 top-full mt-2 w-80 rounded-2xl border border-border bg-surface p-3 shadow-xl">
                {searching ? (
                  <p className="py-3 text-center text-xs text-muted">Searching...</p>
                ) : suggestions.length === 0 ? (
                  <p className="py-3 text-center text-xs text-muted">
                    No pieces matching &ldquo;{query.trim()}&rdquo;
                  </p>
                ) : (
                  <>
                    <ul className="divide-y divide-border">
                      {suggestions.slice(0, 5).map((item) => (
                        <li key={item.id}>
                          <Link
                            href={`/products/${item.slug}`}
                            onClick={() => setDesktopSearchOpen(false)}
                            className="flex items-center gap-3 py-2 hover:bg-canvas"
                          >
                            <div className="relative h-12 w-9 shrink-0 overflow-hidden bg-stone">
                              <Image
                                src={item.image_url}
                                alt={item.title}
                                fill
                                sizes="36px"
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-medium text-ink">
                                {item.title}
                              </p>
                              <p className="text-xs text-muted tabular-nums">
                                {formatINR(item.base_price_paise)}
                              </p>
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={`/search?q=${encodeURIComponent(query.trim())}`}
                      onClick={() => setDesktopSearchOpen(false)}
                      className="mt-2 block border-t border-border pt-2 text-center text-xs font-medium uppercase tracking-[0.12em] text-ink hover:text-accent"
                    >
                      View all results
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Mobile search icon */}
          <button
            type="button"
            onClick={() => setMobileSearchOpen(true)}
            aria-label="Open search"
            className="flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-tint-rose hover:text-accent lg:hidden"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Admin shortcut only when signed in as admin */}
          {user?.isAdmin && (
            <Link
              href="/admin"
              className="hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-plum/25 bg-tint-plum px-3.5 text-xs font-semibold text-plum transition-colors hover:bg-plum hover:text-white"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Admin</span>
            </Link>
          )}

          {/* Always-visible Cart icon + live count badge */}
          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Shopping bag with ${cart.item_count} ${
              cart.item_count === 1 ? "item" : "items"
            }`}
            className="relative flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-tint-rose hover:text-accent"
          >
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            <span
              aria-live="polite"
              className={`absolute right-1 top-1 flex min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold leading-[18px] text-white tabular-nums transition-opacity ${
                cart.item_count > 0 ? "opacity-100" : "opacity-0"
              }`}
            >
              {displayCount}
            </span>
          </button>
        </div>
      </div>
    </header>

      {/* Mobile Navigation Drawer (rendered outside sticky/blur header so fixed full height works on all mobile browsers) */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex h-dvh lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-ink/45 backdrop-blur-[1px]"
          />
          <div className="relative z-10 flex h-full w-[86%] max-w-xs flex-col rounded-r-3xl bg-surface shadow-2xl overflow-hidden">
            <div className="izza-brand-line h-[3px] w-full shrink-0" aria-hidden="true" />
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <Link href="/" onClick={() => setMobileMenuOpen(false)}>
                <Image
                  src="/images/izza-logo.png"
                  alt="IZZA — Love Yourself, Everyday."
                  width={104}
                  height={80}
                  className="h-10 w-auto object-contain"
                />
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-tint-rose hover:text-accent"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav
              aria-label="Mobile categories"
              className="flex-1 overflow-y-auto px-5 py-4 space-y-6"
            >
              <div>
                <p className="px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
                  Shop
                </p>
                <ul className="mt-2 space-y-1">
                  <li>
                    <Link
                      href="/shop"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-[44px] items-center rounded-full px-3 text-sm font-semibold text-ink hover:bg-tint-rose hover:text-accent"
                    >
                      Shop All Women&apos;s Clothing
                    </Link>
                  </li>
                  {categories.map((cat) => (
                    <li key={cat.id}>
                      <Link
                        href={`/categories/${cat.slug}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex min-h-[44px] items-center rounded-full px-3 text-sm font-medium text-ink hover:bg-tint-plum hover:text-plum"
                      >
                        {cat.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-border pt-4">
                <p className="px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-teal">
                  Information
                </p>
                <ul className="mt-2 space-y-1">
                  <li>
                    <Link
                      href="/track"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-[44px] items-center rounded-full px-3 text-sm font-medium text-teal hover:bg-tint-teal"
                    >
                      Track Order
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/size-guide"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-[44px] items-center rounded-full px-3 text-sm text-ink hover:bg-tint-gold"
                    >
                      Size Guide
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/about"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-[44px] items-center rounded-full px-3 text-sm text-ink hover:bg-canvas"
                    >
                      About IZZA
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/contact"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-[44px] items-center rounded-full px-3 text-sm text-ink hover:bg-canvas"
                    >
                      Contact Us
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/#visit-salem"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-[44px] items-center rounded-full px-3 text-sm font-medium text-teal hover:bg-tint-teal"
                    >
                      Visit Our Store
                    </Link>
                  </li>
                </ul>
              </div>
            </nav>

            <div className="space-y-2 border-t border-border bg-tint-rose/50 px-5 pt-4 pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+1rem))]">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openDrawer();
                }}
                className="izza-btn-primary flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full text-xs font-semibold uppercase tracking-[0.14em]"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>Shopping Bag ({cart.item_count})</span>
              </button>

              {user?.isAdmin && (
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-plum/30 bg-white text-xs font-semibold uppercase tracking-[0.14em] text-plum"
                >
                  <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Admin Dashboard</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Full-Screen Search Modal */}
      {mobileSearchOpen && (
        <div
          className="fixed inset-0 z-50 flex h-dvh flex-col bg-surface lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Search products"
        >
          <div className="flex items-center gap-2 border-b border-border px-4 py-3">
            <form
              role="search"
              method="get"
              action="/search"
              onSubmit={handleSearchSubmit}
              className="flex flex-1 items-center gap-2"
            >
              <label htmlFor="mobile-search-input" className="sr-only">
                Search IZZA womenswear
              </label>
              <input
                id="mobile-search-input"
                type="search"
                name="q"
                autoFocus
                value={query}
                onChange={(e) => {
                  const val = e.target.value;
                  setQuery(val);
                  if (val.trim().length < 2) setSuggestions([]);
                }}
                placeholder="Search dresses, co-ord sets, kurtas…"
                className="h-12 flex-1 rounded-full border border-border bg-canvas px-4 text-base text-ink placeholder:text-muted focus:border-accent focus:outline-none"
              />
              <button
                type="submit"
                className="izza-btn-primary flex h-12 items-center justify-center rounded-full px-5 text-xs font-semibold uppercase tracking-[0.14em]"
              >
                Search
              </button>
            </form>
            <button
              type="button"
              onClick={() => setMobileSearchOpen(false)}
              aria-label="Close search"
              className="flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-tint-rose"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4">
            {query.trim().length < 2 ? (
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
                  Explore Categories
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/categories/${cat.slug}`}
                      onClick={() => setMobileSearchOpen(false)}
                      className="inline-flex min-h-[40px] items-center rounded-full border border-border bg-tint-plum/50 px-4 text-xs font-medium text-ink hover:border-plum hover:text-plum"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            ) : searching ? (
              <p className="text-sm text-muted">Searching collection...</p>
            ) : suggestions.length === 0 ? (
              <p className="text-sm text-muted">
                No pieces found for &ldquo;{query.trim()}&rdquo;.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {suggestions.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={() => setMobileSearchOpen(false)}
                      className="flex items-center gap-3 py-3"
                    >
                      <div className="relative h-16 w-12 shrink-0 overflow-hidden bg-stone">
                        <Image
                          src={item.image_url}
                          alt={item.title}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-ink">{item.title}</p>
                        <p className="text-xs text-muted tabular-nums">
                          {formatINR(item.base_price_paise)}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </>
  );
}
