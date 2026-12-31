"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  ClipboardList,
  GitCompareArrows,
  Heart,
  LayoutGrid,
  List,
  Printer,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { useQuoteBag } from "@/hooks/useQuoteBag";
import { ProductCard } from "./ProductCard";
import { ProductAssistant } from "./ProductAssistant";
import { VoiceSearchButton } from "./VoiceSearchButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { SafeImage } from "@/components/ui/SafeImage";
import { Button, buttonClasses } from "@/components/ui/Button";
import { formatPrice, pickLocalized } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import type { AvailabilityStatus, Category, Product } from "@/types/database";

export function ProductCatalogClient({
  products,
  categories,
  whatsappNumber,
  initialCategory = "all",
}: {
  products: Product[];
  categories: Category[];
  whatsappNumber: string;
  initialCategory?: string;
}) {
  const { t, locale } = useLanguage();
  const {
    totalCount,
    openDrawer,
    addItem,
    favourites,
    compareIds,
    toggleCompare,
    clearCompare,
    recentlyViewed,
  } = useQuoteBag();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [availability, setAvailability] = useState<"all" | AvailabilityStatus>("all");
  const [sortBy, setSortBy] = useState<"featured" | "name_asc" | "name_desc" | "price_asc">("featured");
  const [onlyFavourites, setOnlyFavourites] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [showHelper, setShowHelper] = useState(false);

  const countsByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      if (p.category?.slug) {
        map.set(p.category.slug, (map.get(p.category.slug) ?? 0) + 1);
      }
    }
    return map;
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (onlyFavourites && !favourites.includes(p.id)) return false;
      if (selectedCategory !== "all" && p.category?.slug !== selectedCategory) return false;
      if (availability !== "all" && p.availability !== availability) return false;
      if (q) {
        const hay = [
          p.name,
          p.name_mr,
          p.name_hi,
          p.short_description,
          p.material,
          p.category?.name,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      }
      return true;
    });

    if (sortBy === "name_asc") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === "name_desc") {
      return [...list].sort((a, b) => b.name.localeCompare(a.name));
    }
    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => {
        const ap = a.price ?? Number.POSITIVE_INFINITY;
        const bp = b.price ?? Number.POSITIVE_INFINITY;
        return ap - bp;
      });
    }
    return [...list].sort((a, b) => {
      if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
      return a.sort_order - b.sort_order;
    });
  }, [products, search, selectedCategory, availability, onlyFavourites, favourites, sortBy]);

  const comparedProducts = useMemo(
    () => products.filter((p) => compareIds.includes(p.id)),
    [products, compareIds]
  );

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p))
        .slice(0, 4),
    [recentlyViewed, products]
  );

  const activeFilterCount =
    (selectedCategory !== "all" ? 1 : 0) +
    (availability !== "all" ? 1 : 0) +
    (onlyFavourites ? 1 : 0) +
    (search.trim() ? 1 : 0);

  const clearAll = () => {
    setSearch("");
    setSelectedCategory("all");
    setAvailability("all");
    setOnlyFavourites(false);
  };

  const renderFilters = (idPrefix: "desktop" | "mobile") => (
    <div className="space-y-5">
      <div>
        <label
          htmlFor={`${idPrefix}-catalog-search`}
          className="mb-1.5 block text-xs font-semibold text-ink-secondary"
        >
          {t.common.search}
        </label>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
          />
          <input
            id={`${idPrefix}-catalog-search`}
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.products.searchPlaceholder}
            className="min-h-11 w-full rounded-sm border border-border-strong bg-canvas pl-10 pr-10 text-base text-ink placeholder:text-ink-muted/80 focus:border-ink focus:outline-none sm:text-sm"
          />
          {search ? (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center text-ink-muted hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>
        <div className="mt-2">
          <VoiceSearchButton onTranscript={(text) => setSearch(text)} />
        </div>
      </div>

      {/* Favourites shortcut */}
      <button
        type="button"
        onClick={() => {
          setOnlyFavourites((v) => !v);
          setMobileFiltersOpen(false);
        }}
        aria-pressed={onlyFavourites}
        className={cn(
          "flex min-h-11 w-full items-center justify-between rounded-sm border px-3.5 text-sm font-medium transition-colors",
          onlyFavourites
            ? "border-accent-accessible bg-accent-soft text-accent-accessible"
            : "border-border bg-canvas text-ink-secondary hover:border-ink"
        )}
      >
        <span className="flex items-center gap-2">
          <Heart className={cn("h-4 w-4", onlyFavourites && "fill-current")} aria-hidden="true" />
          {t.common.favourites}
        </span>
        <span className="text-xs">{favourites.length}</span>
      </button>

      {/* Categories */}
      <div>
        <p className="mb-2 text-xs font-semibold text-ink-secondary">
          {t.products.filterCategory}
        </p>
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setMobileFiltersOpen(false);
            }}
            aria-pressed={selectedCategory === "all"}
            className={cn(
              "flex min-h-10 items-center justify-between rounded-sm border px-3 text-left text-sm transition-colors",
              selectedCategory === "all"
                ? "border-charcoal-900 bg-charcoal-900 font-semibold text-white"
                : "border-border bg-canvas text-ink-secondary hover:border-ink"
            )}
          >
            <span>{t.common.all}</span>
            <span className="text-xs opacity-80">{products.length}</span>
          </button>

          {categories.map((cat) => {
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.slug);
                  setMobileFiltersOpen(false);
                }}
                aria-pressed={active}
                className={cn(
                  "flex min-h-10 items-center justify-between gap-2 rounded-sm border px-3 text-left text-sm transition-colors",
                  active
                    ? "border-charcoal-900 bg-charcoal-900 font-semibold text-white"
                    : "border-border bg-canvas text-ink-secondary hover:border-ink"
                )}
              >
                <span className="truncate">
                  {pickLocalized(locale, cat.name, cat.name_mr, cat.name_hi)}
                </span>
                <span className="shrink-0 text-xs opacity-80">
                  {countsByCategory.get(cat.slug) ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Availability */}
      <div>
        <label
          htmlFor={`${idPrefix}-catalog-availability`}
          className="mb-1.5 block text-xs font-semibold text-ink-secondary"
        >
          {t.products.filterAvailability}
        </label>
        <select
          id={`${idPrefix}-catalog-availability`}
          value={availability}
          onChange={(e) => setAvailability(e.target.value as "all" | AvailabilityStatus)}
          className="min-h-11 w-full rounded-sm border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
        >
          <option value="all">{t.common.all}</option>
          <option value="in_stock">{t.common.availability.in_stock}</option>
          <option value="made_to_order">{t.common.availability.made_to_order}</option>
          <option value="out_of_stock">{t.common.availability.out_of_stock}</option>
        </select>
      </div>

      {activeFilterCount > 0 ? (
        <Button type="button" variant="outline" onClick={clearAll} className="min-h-11 w-full">
          Clear Filters ({activeFilterCount})
        </Button>
      ) : null}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Compact toggle for Smart Guided Product Assistant */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-border bg-surface px-4 py-3">
        <p className="text-sm text-ink-secondary">
          Not sure which product fits your project?
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowHelper((v) => !v)}
            className="min-h-10 rounded-sm border border-accent-accessible bg-accent-soft px-3.5 text-xs font-semibold text-accent-accessible hover:bg-accent-accessible hover:text-white"
          >
            {showHelper ? "Hide Product Helper" : "Help Me Choose"}
          </button>
          <Link
            href="/catalogue"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-border-strong bg-canvas px-3.5 text-xs font-semibold text-ink hover:border-ink"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            {t.common.downloadCatalogue}
          </Link>
        </div>
      </div>

      {showHelper ? <ProductAssistant products={products} /> : null}

      <div className="grid gap-7 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
        <aside className="hidden lg:sticky lg:top-24 lg:block">
          <div className="rounded-sm border border-border bg-surface p-5">
            {renderFilters("desktop")}
          </div>
        </aside>

        <div className="min-w-0 space-y-5">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-sm border border-border bg-surface p-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((v) => !v)}
                aria-expanded={mobileFiltersOpen}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-border-strong bg-canvas px-3 text-xs font-semibold text-ink lg:hidden"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</span>
                {mobileFiltersOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              </button>

              <p className="hidden text-sm text-ink-muted sm:block">
                <strong className="text-ink">{filtered.length}</strong> of {products.length} products
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="sr-only" htmlFor="catalog-sort">
                Sort products
              </label>
              <select
                id="catalog-sort"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as "featured" | "name_asc" | "name_desc" | "price_asc"
                  )
                }
                className="min-h-10 rounded-sm border border-border-strong bg-canvas px-2.5 text-base text-ink sm:text-xs"
              >
                <option value="featured">Sort: Featured</option>
                <option value="name_asc">Name: A to Z</option>
                <option value="name_desc">Name: Z to A</option>
                <option value="price_asc">Price: Low to High</option>
              </select>

              {/* Grid / List View Switch */}
              <div className="inline-flex rounded-sm border border-border-strong bg-canvas p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-pressed={viewMode === "grid"}
                  aria-label="Grid view"
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-sm",
                    viewMode === "grid" ? "bg-charcoal-900 text-white" : "text-ink-muted"
                  )}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-pressed={viewMode === "list"}
                  aria-label="List view"
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-sm",
                    viewMode === "list" ? "bg-charcoal-900 text-white" : "text-ink-muted"
                  )}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>

              {comparedProducts.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setCompareOpen(true)}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-charcoal-900 bg-charcoal-900 px-3 text-xs font-semibold text-white"
                >
                  <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.common.compare} ({comparedProducts.length})</span>
                </button>
              ) : null}

              <button
                type="button"
                onClick={openDrawer}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-accent-accessible bg-accent-soft px-3 text-xs font-semibold text-ink hover:bg-accent-accessible hover:text-white"
              >
                <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.common.basket} ({totalCount})</span>
              </button>
            </div>
          </div>

          {mobileFiltersOpen ? (
            <div className="rounded-sm border border-border bg-surface p-4 lg:hidden">
              {renderFilters("mobile")}
            </div>
          ) : null}

          {filtered.length === 0 ? (
            <EmptyState
              title={t.products.emptyTitle}
              description={t.products.emptyBody}
              action={
                <Button type="button" variant="outline" onClick={clearAll} className="min-h-11">
                  Show All Products
                </Button>
              }
            />
          ) : viewMode === "grid" ? (
            <div>
              <h2 className="sr-only">Product Results</h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {filtered.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  whatsappNumber={whatsappNumber}
                  view="grid"
                  priority={idx < 2}
                />
              ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="sr-only">Product Results</h2>
              {filtered.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  whatsappNumber={whatsappNumber}
                  view="list"
                  priority={idx < 2}
                />
              ))}
            </div>
          )}

          {/* Recently Viewed */}
          {recentProducts.length > 0 ? (
            <section className="mt-10 border-t border-border pt-8">
              <h2 className="font-display text-lg font-bold text-ink">
                Recently Viewed
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {recentProducts.map((item) => {
                  const img = item.images.find((i) => i.is_primary) ?? item.images[0];
                  return (
                    <Link
                      key={item.id}
                      href={`/products/${item.slug}`}
                      className="flex flex-col overflow-hidden rounded-sm border border-border bg-surface hover:border-ink"
                    >
                      <div className="relative aspect-[4/3] bg-surface-muted">
                        <SafeImage
                          src={img?.url ?? ""}
                          alt={item.name}
                          fill
                          loading="lazy"
                          sizes="200px"
                          className="object-cover"
                        />
                      </div>
                      <p className="truncate p-2.5 text-xs font-semibold text-ink">
                        {pickLocalized(locale, item.name, item.name_mr, item.name_hi)}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </section>
          ) : null}
        </div>
      </div>

      {/* Product Comparison Dialog */}
      {compareOpen && comparedProducts.length > 0 ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Compare Products"
          className="fixed inset-0 z-[120] flex items-center justify-center bg-charcoal-950/70 p-4"
          onClick={() => setCompareOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-4xl overflow-auto rounded-sm border border-border bg-surface p-5 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="font-display text-xl font-bold text-ink">
                Compare Products ({comparedProducts.length})
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    clearCompare();
                    setCompareOpen(false);
                  }}
                  className="text-xs font-medium text-ink-muted underline"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setCompareOpen(false)}
                  aria-label="Close comparison"
                  className="flex h-10 w-10 items-center justify-center border border-border"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              {comparedProducts.map((p) => {
                const img = p.images.find((i) => i.is_primary) ?? p.images[0];
                return (
                  <div key={p.id} className="space-y-3 border border-border bg-canvas p-4 text-sm">
                    <div className="relative aspect-[4/3] bg-surface-muted">
                      <SafeImage src={img?.url ?? ""} alt={p.name} fill sizes="260px" className="object-cover" />
                    </div>
                    <h3 className="font-display text-base font-bold text-ink">{p.name}</h3>
                    <dl className="space-y-1.5 text-xs">
                      <div className="flex justify-between gap-2">
                        <dt className="text-ink-muted">Category</dt>
                        <dd className="text-right font-medium text-ink">{p.category?.name || "—"}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-ink-muted">Material</dt>
                        <dd className="text-right font-medium text-ink">{p.material || "—"}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-ink-muted">Dimensions</dt>
                        <dd className="text-right font-medium text-ink">{p.dimensions || "On enquiry"}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-ink-muted">Price</dt>
                        <dd className="text-right font-semibold text-ink">
                          {formatPrice(p.price, p.price_label || "Request a Quote")}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-ink-muted">Status</dt>
                        <dd className="text-right font-medium text-ink">
                          {t.common.availability[p.availability]}
                        </dd>
                      </div>
                    </dl>
                    <div className="flex flex-col gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          addItem(
                            {
                              productId: p.id,
                              slug: p.slug,
                              productName: p.name,
                              variantLabel: null,
                              imageUrl: img?.url ?? "",
                            },
                            "1"
                          );
                          setCompareOpen(false);
                          openDrawer();
                        }}
                        className={buttonClasses({
                          variant: "primary",
                          size: "sm",
                          className: "min-h-9 w-full font-sans text-xs tracking-normal normal-case",
                        })}
                      >
                        Add to Quotation
                      </button>
                      <div className="flex gap-2">
                        <Link
                          href={`/products/${p.slug}`}
                          className={buttonClasses({ variant: "outline", size: "sm", className: "flex-1 font-sans text-xs tracking-normal normal-case" })}
                        >
                          View Details
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleCompare(p.id)}
                          className="border border-border-strong px-2.5 text-xs hover:border-ink"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
