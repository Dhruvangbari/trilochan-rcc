"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, Printer } from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";
import { Button, buttonClasses } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils/format";
import type { Category, Product, SiteSettings } from "@/types/database";

export function PrintableCatalogueClient({
  settings,
  categories,
  products,
  initialSelectedSlugs = [],
}: {
  settings: SiteSettings;
  categories: Category[];
  products: Product[];
  initialSelectedSlugs?: string[];
}) {
  const [selectedSlugs, setSelectedSlugs] = useState<Set<string>>(
    () => new Set(initialSelectedSlugs)
  );
  const [mode, setMode] = useState<"all" | "selected">(
    initialSelectedSlugs.length > 0 ? "selected" : "all"
  );

  const displayedProducts = useMemo(() => {
    if (mode === "selected" && selectedSlugs.size > 0) {
      return products.filter((p) => selectedSlugs.has(p.slug));
    }
    return products;
  }, [products, mode, selectedSlugs]);

  const toggleProduct = (slug: string) => {
    setSelectedSlugs((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  return (
    <div className="container-site pb-20 pt-8 sm:pt-12">
      {/* Screen-only controls */}
      <div className="no-print mb-8 space-y-4 rounded-sm border border-border bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/products"
              className="mb-1 inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Products
            </Link>
            <h1 className="font-display text-2xl font-bold text-ink">
              Printable &amp; Downloadable Catalogue
            </h1>
            <p className="text-sm text-ink-muted">
              Choose the full catalogue or pick selected items, then click
              &ldquo;Download PDF / Print&rdquo; and choose <strong>Save as PDF</strong>.
            </p>
          </div>

          <Button
            type="button"
            onClick={() => window.print()}
            size="lg"
            className="min-h-12 font-sans text-sm tracking-normal normal-case"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Download PDF / Print
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
          <button
            type="button"
            onClick={() => setMode("all")}
            className={`min-h-10 rounded-sm border px-4 text-xs font-semibold ${
              mode === "all"
                ? "border-charcoal-900 bg-charcoal-900 text-white"
                : "border-border-strong bg-canvas text-ink"
            }`}
          >
            Full Catalogue ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setMode("selected")}
            className={`min-h-10 rounded-sm border px-4 text-xs font-semibold ${
              mode === "selected"
                ? "border-charcoal-900 bg-charcoal-900 text-white"
                : "border-border-strong bg-canvas text-ink"
            }`}
          >
            Selected Products ({selectedSlugs.size})
          </button>
        </div>

        {mode === "selected" ? (
          <div className="flex flex-wrap gap-2 pt-2">
            {products.map((p) => {
              const checked = selectedSlugs.has(p.slug);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => toggleProduct(p.slug)}
                  className={`min-h-9 rounded-sm border px-3 text-xs ${
                    checked
                      ? "border-accent-accessible bg-accent-soft font-semibold text-ink"
                      : "border-border bg-canvas text-ink-secondary"
                  }`}
                >
                  {checked ? "✓ " : "+ "}
                  {p.name}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      {/* Printable Catalogue Document */}
      <article className="mx-auto max-w-5xl rounded-sm border border-border bg-white p-6 sm:p-10">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-charcoal-900 pb-6">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="h-3 w-3 bg-accent-accessible" aria-hidden="true" />
              <h2 className="font-display text-3xl font-bold text-ink">
                {settings.business_name}
              </h2>
            </div>
            <p className="mt-1 font-devanagari text-base text-ink-secondary">
              {settings.business_name_mr}
            </p>
            <p className="mt-2 font-devanagari text-sm font-medium text-accent-accessible">
              “{settings.hero_tagline_mr}”
            </p>
          </div>

          <div className="text-sm text-ink-secondary sm:text-right">
            <p className="font-semibold text-ink">{settings.contact_person}</p>
            <p>{settings.phone_display}</p>
            <p className="mt-1 max-w-xs text-xs">{settings.address}</p>
          </div>
        </header>

        <div className="mt-6 flex flex-wrap gap-2 text-xs text-ink-muted">
          <span className="font-semibold text-ink">Categories:</span>
          {categories.map((c) => (
            <span key={c.id} className="rounded-sm bg-canvas px-2 py-0.5">
              {c.name}
            </span>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {displayedProducts.map((product) => {
            const img = product.images.find((i) => i.is_primary) ?? product.images[0];
            return (
              <div
                key={product.id}
                className="print-avoid-break flex flex-col overflow-hidden border border-border bg-white"
              >
                <div className="relative aspect-[4/3] w-full bg-surface-muted">
                  <SafeImage
                    src={img?.url ?? ""}
                    alt={product.name}
                    fill
                    sizes="400px"
                    className="object-cover"
                  />
                </div>
                <div className="p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-accent-accessible">
                    {product.category?.name || "RCC Product"}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold text-ink">
                    {product.name}
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-ink-secondary">
                    {product.short_description}
                  </p>
                  <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-2 text-xs">
                    <div>
                      <dt className="text-ink-muted">Material</dt>
                      <dd className="font-medium text-ink">
                        {product.material || "Cement / RCC"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">Price</dt>
                      <dd className="font-semibold text-ink">
                        {formatPrice(product.price, product.price_label || "Request a Quote")}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            );
          })}
        </div>

        <footer className="mt-10 border-t border-border pt-4 text-center text-xs text-ink-muted">
          <p>
            Prices, dimensions, and availability are confirmed directly on
            enquiry. Contact {settings.contact_person}: {settings.phone_display} ·{" "}
            {settings.address}
          </p>
        </footer>
      </article>

      <div className="no-print mt-6 text-center">
        <Link
          href="/contact"
          className={buttonClasses({
            variant: "outline",
            className: "min-h-11 font-sans text-sm tracking-normal normal-case",
          })}
        >
          Request a Quotation for Listed Items
        </Link>
      </div>
    </div>
  );
}
