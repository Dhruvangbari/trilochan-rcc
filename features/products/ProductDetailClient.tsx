"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Expand,
  Heart,
  MessageCircle,
  Phone,
  Plus,
  Share2,
  X,
  ZoomIn,
} from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { AnalyticsPing } from "@/components/ui/AnalyticsPing";
import { ProductCard } from "./ProductCard";
import { useLanguage } from "@/hooks/useLanguage";
import { useQuoteBag } from "@/hooks/useQuoteBag";
import { formatPrice, getAvailabilityStyle, pickLocalized } from "@/lib/utils/format";
import { buildProductEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils/cn";
import type { Product, SiteSettings } from "@/types/database";

export function ProductDetailClient({
  product,
  relatedProducts,
  settings,
  productUrl,
}: {
  product: Product;
  relatedProducts: Product[];
  settings: SiteSettings;
  productUrl: string;
}) {
  const { locale, t } = useLanguage();
  const {
    addItem,
    hasItem,
    openDrawer,
    toggleFavourite,
    isFavourite,
    trackRecentlyViewed,
  } = useQuoteBag();

  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [variantIndex, setVariantIndex] = useState(0);
  const [quantity, setQuantity] = useState("1");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [sharedFeedback, setSharedFeedback] = useState(false);

  useEffect(() => {
    trackRecentlyViewed(product.id);
  }, [product.id, trackRecentlyViewed]);

  const images =
    product.images.length > 0
      ? product.images
      : [
          {
            id: "fallback",
            product_id: product.id,
            url: "",
            alt_text: product.name,
            sort_order: 0,
            is_primary: true,
            created_at: product.created_at,
          },
        ];

  const activeImage = images[activeIndex] ?? images[0];
  const activeVariant = product.variants[variantIndex] ?? null;

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") setActiveIndex((prev) => (prev + 1) % images.length);
      if (e.key === "ArrowLeft")
        setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, images.length]);

  const name = pickLocalized(locale, product.name, product.name_mr, product.name_hi);
  const description = pickLocalized(
    locale,
    product.description || product.short_description,
    product.description_mr || product.short_description_mr,
    product.description_hi || product.short_description_hi
  );
  const categoryName = product.category
    ? pickLocalized(
        locale,
        product.category.name,
        product.category.name_mr,
        product.category.name_hi
      )
    : null;

  const effectiveAvailability = activeVariant?.availability ?? product.availability;
  const effectivePrice = activeVariant?.price ?? product.price;
  const effectiveDimensions =
    activeVariant?.dimensions || product.dimensions || t.products.specPlaceholder;
  const availStyle = getAvailabilityStyle(effectiveAvailability);
  const inBag = hasItem(product.id, activeVariant?.label ?? null);
  const fav = isFavourite(product.id);

  const waHref = buildWhatsAppUrl(
    buildProductEnquiryMessage({
      productName: product.name,
      variantLabel: activeVariant?.label,
      quantity: quantity.trim() && quantity.trim() !== "1" ? quantity.trim() : undefined,
      productUrl,
    }),
    settings.whatsapp_number
  );

  async function handleShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: name, url: productUrl });
        return;
      } catch {
        // Fallback to copy
      }
    }
    try {
      await navigator.clipboard.writeText(productUrl);
      setSharedFeedback(true);
      setTimeout(() => setSharedFeedback(false), 2000);
    } catch {
      setSharedFeedback(false);
    }
  }

  return (
    <div className="container-site pb-20 pt-8 sm:pt-12">
      <AnalyticsPing
        eventType="product_view"
        path={`/products/${product.slug}`}
        label={product.name}
      />

      <Link
        href="/products"
        className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t.common.backToProducts}
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Photos */}
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-sm border border-border bg-surface-muted">
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setZoomOrigin({
                  x: ((e.clientX - rect.left) / rect.width) * 100,
                  y: ((e.clientY - rect.top) / rect.height) * 100,
                });
              }}
              onMouseLeave={() => setZoomed(false)}
              aria-label={t.products.zoomHint}
              className="relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden"
            >
              <SafeImage
                src={activeImage.url}
                alt={activeImage.alt_text || name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                style={{
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                  transform: zoomed ? "scale(1.8)" : "scale(1)",
                }}
                className="object-cover transition-transform duration-200"
              />
            </button>

            <div className="absolute bottom-3 right-3 flex gap-2">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-sm bg-charcoal-900/85 px-3 text-xs font-medium text-white"
              >
                <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{zoomed ? "Reset" : "Zoom"}</span>
              </button>
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Open full-screen preview"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-sm bg-charcoal-900/85 px-3 text-xs font-medium text-white"
              >
                <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Full Screen</span>
              </button>
            </div>

            {images.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev - 1 + images.length) % images.length)}
                  aria-label="Previous image"
                  className="absolute left-2.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-sm bg-charcoal-900/80 text-white"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % images.length)}
                  aria-label="Next image"
                  className="absolute right-2.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-sm bg-charcoal-900/80 text-white"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            ) : null}
          </div>

          {images.length > 1 ? (
            <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => {
                    setActiveIndex(i);
                    setZoomed(false);
                  }}
                  aria-current={i === activeIndex}
                  className={cn(
                    "relative h-20 w-24 shrink-0 overflow-hidden rounded-sm border",
                    i === activeIndex ? "border-accent-accessible ring-2 ring-accent-soft" : "border-border opacity-75 hover:opacity-100"
                  )}
                >
                  <SafeImage
                    src={img.url}
                    alt={img.alt_text || `${name} photo ${i + 1}`}
                    fill
                    loading="eager"
                    sizes="120px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Details & Actions */}
        <div className="lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <Badge className={cn(availStyle.bg, availStyle.ink)}>
                {t.common.availability[effectiveAvailability]}
              </Badge>
              {product.is_placeholder ? (
                <Badge className="bg-surface-muted text-ink-secondary">
                  Verify Details on Enquiry
                </Badge>
              ) : null}
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => toggleFavourite(product.id)}
                aria-label={fav ? "Remove from favourites" : "Save to favourites"}
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-sm border",
                  fav ? "border-accent-accessible bg-accent-soft text-accent-accessible" : "border-border-strong bg-surface text-ink"
                )}
              >
                <Heart className={cn("h-4 w-4", fav && "fill-current")} />
              </button>
              <button
                type="button"
                onClick={handleShare}
                aria-label="Share product link"
                className="inline-flex h-10 items-center gap-1.5 rounded-sm border border-border-strong bg-surface px-3 text-xs font-medium text-ink"
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
                <span>{sharedFeedback ? t.common.copied : t.common.share}</span>
              </button>
            </div>
          </div>

          {categoryName ? (
            <p className="mt-4 text-xs font-semibold tracking-wide text-accent-accessible uppercase">
              {categoryName}
            </p>
          ) : null}

          <h1 className="mt-1.5 font-display text-2xl font-bold leading-tight text-ink sm:text-3xl">
            {name}
          </h1>

          <p className="mt-3 text-xl font-bold text-ink">
            {formatPrice(effectivePrice, product.price_label || t.common.requestQuote)}
          </p>

          {description ? (
            <p className="mt-4 text-sm leading-7 text-ink-secondary sm:text-base">
              {description}
            </p>
          ) : null}

          {product.variants.length > 0 ? (
            <div className="mt-6 border-t border-border pt-5">
              <h2 className="text-xs font-semibold text-ink-muted uppercase">
                {t.products.variants}
              </h2>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.variants.map((variant, i) => (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setVariantIndex(i)}
                    aria-pressed={i === variantIndex}
                    className={cn(
                      "min-h-10 rounded-sm border px-3.5 text-xs font-medium transition-colors",
                      i === variantIndex
                        ? "border-charcoal-900 bg-charcoal-900 text-white"
                        : "border-border-strong bg-surface text-ink hover:border-ink"
                    )}
                  >
                    {variant.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <dl className="mt-6 divide-y divide-border border-y border-border text-sm">
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-ink-muted">{t.products.dimensions}</dt>
              <dd className="text-right font-medium text-ink">{effectiveDimensions}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-ink-muted">{t.products.material}</dt>
              <dd className="text-right font-medium text-ink">
                {product.material || t.products.specPlaceholder}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-ink-muted">{t.products.availabilityLabel}</dt>
              <dd className="text-right font-medium text-ink">
                {t.common.availability[effectiveAvailability]}
              </dd>
            </div>
          </dl>

          {/* Quantity + Actions */}
          <div className="mt-6 space-y-3">
            <div className="flex items-center gap-3">
              <label htmlFor="detail-qty" className="text-sm font-medium text-ink-secondary">
                Quantity:
              </label>
              <input
                id="detail-qty"
                type="text"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="e.g. 10 pcs"
                className="min-h-11 w-32 rounded-sm border border-border-strong bg-surface px-3 text-base text-ink sm:text-sm"
              />
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses({
                  variant: "primary",
                  size: "lg",
                  className: "min-h-12 w-full font-sans text-sm tracking-normal normal-case sm:flex-1",
                })}
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Ask on WhatsApp
              </a>
              <a
                href={`tel:${settings.phone_e164}`}
                className={buttonClasses({
                  variant: "outline",
                  size: "lg",
                  className: "min-h-12 w-full font-sans text-sm tracking-normal normal-case sm:w-auto",
                })}
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                {t.common.callNow}
              </a>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!inBag) {
                  addItem(
                    {
                      productId: product.id,
                      slug: product.slug,
                      productName: product.name,
                      variantLabel: activeVariant?.label ?? null,
                      imageUrl: activeImage.url,
                    },
                    quantity.trim() || "1"
                  );
                }
                openDrawer();
              }}
              className={buttonClasses({
                variant: inBag ? "dark" : "outline",
                size: "lg",
                className: "min-h-12 w-full font-sans text-sm tracking-normal normal-case",
              })}
            >
              {inBag ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Open Quotation Basket
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add to Quotation Basket
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 ? (
        <section className="mt-16 border-t border-border pt-12">
          <h2 className="font-display text-2xl font-bold text-ink">
            {t.products.relatedHeading}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                whatsappNumber={settings.whatsapp_number}
              />
            ))}
          </div>
        </section>
      ) : null}

      {lightboxOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${name} full-screen preview`}
          className="fixed inset-0 z-[120] flex flex-col justify-between bg-charcoal-950/95 p-4 pb-safe pt-safe text-white sm:p-8"
        >
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs text-ink-inverse-muted">
              {activeIndex + 1} / {images.length} · {name}
            </p>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close full-screen preview"
              className="flex h-11 w-11 items-center justify-center border border-charcoal-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="relative mx-auto my-4 h-[68vh] w-full max-w-6xl">
            <SafeImage src={activeImage.url} alt={activeImage.alt_text || name} fill sizes="95vw" className="object-contain" />
          </div>
          {images.length > 1 ? (
            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev - 1 + images.length) % images.length)}
                aria-label="Previous image"
                className="flex h-12 w-12 items-center justify-center border border-charcoal-700"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev + 1) % images.length)}
                aria-label="Next image"
                className="flex h-12 w-12 items-center justify-center border border-charcoal-700"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <div />
          )}
        </div>
      ) : null}
    </div>
  );
}
