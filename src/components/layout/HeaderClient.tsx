"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, startTransition } from "react";
import { useTranslations, useLocale } from "next-intl";
import { usePathname, useRouter } from "next/navigation";
import { SearchAutocomplete } from "@/components/search/SearchAutocomplete";
import { LocaleSwitcher } from "@/components/layout/LocaleSwitcher";
import { useActionState } from "react";
import { signOut } from "@/actions/auth";

type HeaderClientProps = {
  isAdmin: boolean;
  showLocaleSelector: boolean;
};

export function HeaderClient({ isAdmin, showLocaleSelector }: HeaderClientProps) {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [state, signOutAction, pending] = useActionState(signOut, {
    success: false,
    message: "",
  });

  useEffect(() => {
    if (state.success) {
      router.refresh();
    }
  }, [router, state.success]);

  const basePath = pathname.replace(/^\/(en|ar)/, "") || "/";

  const navLink = (href: string, label: string) => {
    const fullHref = `/${locale}${href === "/" ? "" : href}`;
    const active = basePath === href || (href !== "/" && basePath.startsWith(href));
    return (
      <Link
        href={fullHref}
        className={`inline-flex min-h-[48px] items-center rounded-full border-b-2 border-transparent px-3 py-2 text-sm transition-colors duration-200 ${
          active
            ? "font-medium text-brand-bronze border-[#c37e3a]"
            : "text-brand-taupe hover:text-brand-gold"
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-50 border-b border-brand-gold/20 bg-cream-light/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between lg:px-6">
        <Link href="/" className="inline-flex shrink-0 items-center gap-4 pr-6" aria-label="Ruheqalam home">
          <div className="flex items-center gap-3">
            <span className="logo-ring">
              <span className="logo-inner">
                <Image
                  src="/images/logo.png"
                  alt="Ruheqalam"
                  width={80}
                  height={80}
                  className="h-16 w-16 md:h-20 md:w-20 rounded-full"
                  priority
                />
              </span>
            </span>
            <div className="hidden md:block">
              <div className="text-lg font-semibold brand-serif text-brand-bronze">RUH-E-QALAM</div>
              <div className="text-xs tracking-wider text-brand-taupe">SOUL OF THE PEN</div>
            </div>
          </div>
        </Link>

        <div className="flex flex-1 flex-col gap-3 sm:max-w-md sm:flex-row sm:items-center">
          <SearchAutocomplete />
        </div>
        {/* Desktop nav */}
        <nav className="hidden md:flex flex-wrap items-center justify-between gap-4">
          {navLink("/", t("home"))}
          {navLink("/contact", t("contact"))}
          {showLocaleSelector ? <LocaleSwitcher /> : null}

          <a
            href="#"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full px-3 py-2 text-sm text-brand-taupe hover:text-brand-bronze"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" className="text-brand-bronze">
              <path d="M7 2C4.243 2 2 4.243 2 7v10c0 2.757 2.243 5 5 5h10c2.757 0 5-2.243 5-5V7c0-2.757-2.243-5-5-5H7zm0 2h10c1.654 0 3 1.346 3 3v10c0 1.654-1.346 3-3 3H7c-1.654 0-3-1.346-3-3V7c0-1.654 1.346-3 3-3z" />
              <circle cx="12" cy="12" r="3" />
              <circle cx="17.5" cy="6.5" r="0.5" />
            </svg>
            <span className="hidden sm:inline">Instagram</span>
          </a>

          {isAdmin ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                className="min-h-[48px] rounded-full border border-brand-gold/30 bg-brand-gold/10 px-4 py-2 text-sm font-medium text-brand-bronze transition hover:bg-brand-gold/20"
              >
                Studio Portal
              </button>

              {menuOpen ? (
                <div className="absolute right-0 z-50 mt-2 w-56 rounded-3xl border border-brand-gold/20 bg-white p-3 shadow-lg">
                  <Link
                    href={`/studio/gateway#create`}
                    className="block rounded-2xl px-3 py-2 text-sm text-brand-bronze transition hover:bg-cream-light"
                    onClick={() => setMenuOpen(false)}
                  >
                    Create Artwork
                  </Link>
                  <Link
                    href={`/studio/gateway#inventory`}
                    className="mt-1 block rounded-2xl px-3 py-2 text-sm text-brand-bronze transition hover:bg-cream-light"
                    onClick={() => setMenuOpen(false)}
                  >
                    Inventory Operations
                  </Link>
                  <Link
                    href={`/studio/gateway#localization`}
                    className="mt-1 block rounded-2xl px-3 py-2 text-sm text-brand-bronze transition hover:bg-cream-light"
                    onClick={() => setMenuOpen(false)}
                  >
                    Localization Toggle
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      startTransition(() => signOutAction());
                      setMenuOpen(false);
                    }}
                    disabled={pending}
                    className="mt-3 w-full rounded-2xl bg-brand-gold px-3 py-2 text-left text-sm font-semibold text-white hover:bg-brand-bronze disabled:opacity-50"
                  >
                    {pending ? "Signing out…" : "Sign out"}
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </nav>

        {/* Mobile hamburger */}
        <div className="md:hidden flex items-center">
          <button
            type="button"
            aria-label={navOpen ? "Close menu" : "Open menu"}
            aria-expanded={navOpen}
            onClick={() => setNavOpen((s) => !s)}
            className="p-2 rounded-md text-brand-bronze focus:outline-none"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="block">
              {navOpen ? (
                <path d="M6 6L18 18M6 18L18 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile drawer with overlay (click outside to close) */}
        {navOpen ? (
          <>
            <div
              className="fixed inset-0 z-30 bg-black/20 md:hidden"
              onClick={() => setNavOpen(false)}
              aria-hidden
            />
            <div className="md:hidden fixed inset-x-0 top-16 z-40 bg-white border-t border-brand-gold/10 shadow-lg">
              <div className="flex flex-col px-4 py-4">
                {navLink("/", t("home"))}
                {navLink("/contact", t("contact"))}
                {showLocaleSelector ? <div className="py-2"><LocaleSwitcher /></div> : null}
                <a href="#" className="py-2">Instagram</a>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </header>
  );
}
