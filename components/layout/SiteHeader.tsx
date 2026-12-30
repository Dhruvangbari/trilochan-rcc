"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { ClipboardList, Menu, Phone, X } from "lucide-react";
import { useEffect, useState } from "react";
import { publicNavItems } from "@/config/navigation";
import { useLanguage } from "@/hooks/useLanguage";
import { useQuoteBag } from "@/hooks/useQuoteBag";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { buttonClasses } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import type { SiteSettings } from "@/types/database";

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const { t, locale } = useLanguage();
  const { totalCount, openDrawer } = useQuoteBag();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header
      className={cn(
        "no-print sticky top-0 z-50 border-b pt-safe text-ink transition-all duration-200",
        scrolled
          ? "border-border-strong bg-surface/95 shadow-sm backdrop-blur-md"
          : "border-border bg-surface"
      )}
    >
      <div className="container-site flex h-16 items-center justify-between gap-3 sm:h-[72px]">
        {/* Brand mark */}
        <Link
          href="/"
          className="flex min-h-11 shrink-0 items-center gap-2.5 focus-visible:outline-accent-accessible"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-charcoal-900"
          >
            <span className="grid h-4 w-4 grid-cols-2 gap-0.5">
              <span className="col-span-2 h-1.5 bg-white" />
              <span className="h-1.5 bg-accent" />
              <span className="h-1.5 bg-white" />
            </span>
          </span>
          <div className="leading-tight">
            <span className="block whitespace-nowrap font-display text-sm font-bold text-ink sm:text-base">
              {locale === "mr" ? settings.business_name_mr : settings.business_name}
            </span>
            <span className="block whitespace-nowrap text-[11px] text-ink-muted">
              Boisar East, Palghar
            </span>
          </div>
        </Link>

        {/* Desktop navigation (lg+) */}
        <nav aria-label="Primary" className="hidden items-center gap-4 lg:flex xl:gap-6">
          {publicNavItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative whitespace-nowrap py-2 text-sm font-medium transition-colors",
                  active ? "text-ink" : "text-ink-secondary hover:text-ink"
                )}
              >
                {t.nav[item.labelKey]}
                {active ? (
                  <motion.span
                    layoutId="nav-active-indicator"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-accessible"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Desktop right controls */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <LanguageSwitcher tone="light" />

          <button
            type="button"
            onClick={openDrawer}
            aria-label={`${t.common.basket} (${totalCount})`}
            className="relative inline-flex h-10 items-center gap-1.5 rounded-sm border border-border-strong bg-canvas px-3 text-xs font-medium text-ink transition-colors hover:border-ink"
          >
            <ClipboardList className="h-4 w-4 text-accent-accessible" aria-hidden="true" />
            <span className="hidden xl:inline">{t.common.basket}</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-charcoal-900 px-1 text-[11px] font-semibold text-white">
              {totalCount}
            </span>
          </button>

          <Link
            href="/visit"
            className={buttonClasses({
              variant: "primary",
              size: "sm",
              className: "min-h-10 whitespace-nowrap font-sans text-xs tracking-normal normal-case",
            })}
          >
            {t.nav.getQuote}
          </Link>
        </div>

        {/* Mobile & Tablet controls (< lg) */}
        <div className="flex items-center gap-1.5 sm:gap-2 lg:hidden">
          <div className="hidden sm:block">
            <LanguageSwitcher tone="light" />
          </div>

          <button
            type="button"
            onClick={openDrawer}
            aria-label={`${t.common.basket} (${totalCount})`}
            className="relative flex h-11 w-11 items-center justify-center rounded-sm border border-border-strong bg-canvas text-ink"
          >
            <ClipboardList className="h-4 w-4" aria-hidden="true" />
            {totalCount > 0 ? (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent-accessible px-1 text-[10px] font-bold text-white">
                {totalCount}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? t.common.close : t.nav.menu}
            className="flex h-11 w-11 items-center justify-center rounded-sm border border-border-strong bg-canvas text-ink"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Simple accessible mobile / tablet drawer */}
      {menuOpen ? (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-border bg-surface text-ink shadow-lg lg:hidden"
        >
          <div className="container-site flex flex-col py-4">
            <div className="mb-3 flex items-center justify-between border-b border-border pb-3 sm:hidden">
              <span className="text-xs font-medium text-ink-muted">
                {t.common.language}
              </span>
              <LanguageSwitcher tone="light" />
            </div>

            {publicNavItems.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex min-h-12 items-center justify-between border-b border-border text-base font-medium",
                    active ? "text-accent-accessible" : "text-ink"
                  )}
                >
                  <span>{t.nav[item.labelKey]}</span>
                  {active ? (
                    <span className="h-2 w-2 rounded-full bg-accent-accessible" aria-hidden="true" />
                  ) : null}
                </Link>
              );
            })}

            <Link
              href="/visit"
              className="flex min-h-12 items-center border-b border-border text-base font-medium text-ink"
            >
              Plan Your Visit
            </Link>

            <Link
              href="/virtual-tour"
              className="flex min-h-12 items-center border-b border-border text-base font-medium text-ink"
            >
              360° Virtual Tour
            </Link>

            <Link
              href="/garden-studio"
              className="flex min-h-12 items-center border-b border-border text-base font-medium text-ink"
            >
              Garden Design Studio
            </Link>

            <Link
              href="/videos"
              className="flex min-h-12 items-center border-b border-border text-base font-medium text-ink"
            >
              Product Videos
            </Link>

            <Link
              href="/compare"
              className="flex min-h-12 items-center border-b border-border text-base font-medium text-ink"
            >
              Size Comparison
            </Link>

            <Link
              href="/projects"
              className="flex min-h-12 items-center border-b border-border text-base font-medium text-ink"
            >
              Projects
            </Link>

            <Link
              href="/catalogue"
              className="flex min-h-12 items-center border-b border-border text-base font-medium text-ink"
            >
              {t.common.downloadCatalogue}
            </Link>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <a
                href={`tel:${settings.phone_e164}`}
                className={buttonClasses({
                  variant: "outline",
                  size: "lg",
                  className: "min-h-12 w-full font-sans text-sm tracking-normal normal-case",
                })}
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                {t.common.callNow} · {settings.phone_display}
              </a>
              <Link
                href="/contact"
                className={buttonClasses({
                  variant: "primary",
                  size: "lg",
                  className: "min-h-12 w-full font-sans text-sm tracking-normal normal-case",
                })}
              >
                {t.nav.getQuote}
              </Link>
            </div>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
