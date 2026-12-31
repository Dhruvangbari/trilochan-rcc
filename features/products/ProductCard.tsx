"use client";

import Link from "next/link";
import {
  Check,
  Eye,
  GitCompareArrows,
  Heart,
  MessageCircle,
  Plus,
  X,
} from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SafeImage } from "@/components/ui/SafeImage";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { useLanguage } from "@/hooks/useLanguage";
import { useQuoteBag } from "@/hooks/useQuoteBag";
import { useToast } from "@/hooks/useToast";
import { formatPrice, pickLocalized } from "@/lib/utils/format";
import { buildProductEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils/cn";
import type { Product } from "@/types/database";

export function ProductCard({
  product,
  whatsappNumber,
  view = "grid",
  priority = false,
}: {
  product: Product;
  whatsappNumber: string;
  view?: "grid" | "list";
  priority?: boolean;
}) {
  const { locale, t } = useLanguage();
  const {
    addItem,
    hasItem,
    openDrawer,
    toggleFavourite,
    isFavourite,
    toggleCompare,
    isComparing,
  } = useQuoteBag();

  const [qty, setQty] = useState("1");
  const [quickOpen, setQuickOpen] = useState(false);
  const { showToast } = useToast();

  const primaryImage =
    product.images.find((i) => i.is_primary) ?? product.images[0] ?? null;
  const name = pickLocalized(locale, product.name, product.name_mr, product.name_hi);
  const shortDesc = pickLocalized(
    locale,
    product.short_description,
    product.short_description_mr,
    product.short_description_hi
  );
  const categoryName = product.category
    ? pickLocalized(
        locale,
        product.category.name,
        product.category.name_mr,
        product.category.name_hi
      )
    : null;

  const waHref = buildWhatsAppUrl(
    buildProductEnquiryMessage({
      productName: product.name,
      quantity: qty.trim() && qty.trim() !== "1" ? qty.trim() : undefined,
    }),
    whatsappNumber
  );

  const inBag = hasItem(product.id, null);
  const fav = isFavourite(product.id);
  const cmp = isComparing(product.id);

  const isList = view === "list";

  return (
    <>
    <article
      className={cn(
        "card-lift group flex h-full overflow-hidden rounded-sm border border-border bg-surface hover:border-border-strong",
        isList ? "flex-col sm:flex-row" : "flex-col"
      )}
    >
      <div
        className={cn(
          "relative shrink-0 overflow-hidden bg-surface-muted",
          isList ? "aspect-[4/3] w-full sm:w-56 sm:aspect-auto" : "aspect-[4/3] w-full"
        )}
      >
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <SafeImage
            src={primaryImage?.url ?? ""}
            alt={primaryImage?.alt_text || name}
            fill
            priority={priority}
            loading={priority ? undefined : "lazy"}
            sizes={
              isList
                ? "(max-width: 639px) 100vw, 224px"
                : "(max-width: 639px) 100vw, (max-width: 1023px) 50vw, (max-width: 1535px) 33vw, 25vw"
            }
            className="object-cover transition-transform duration-300 md:group-hover:scale-105"
          />
        </Link>

        {/* Top-left subtle photo count / verify badge */}
        <div className="pointer-events-none absolute left-2 top-2 flex flex-wrap gap-1">
          {product.is_placeholder ? (
            <Badge className="bg-charcoal-900/85 text-white">Verify</Badge>
          ) : null}
          {product.images.length > 1 ? (
            <Badge className="bg-white/95 text-ink">{product.images.length} Photos</Badge>
          ) : null}
        </div>

        {/* Top-right Quick Preview, Favourite & Compare icon toggles */}
        <div className="absolute right-2 top-2 flex gap-1.5">
          <button
            type="button"
            onClick={() => setQuickOpen(true)}
            aria-label={`Quick preview ${name}`}
            className="flex h-9 w-9 items-center justify-center rounded-sm border border-border bg-white/95 text-ink-secondary shadow-sm transition-colors hover:text-ink"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              toggleFavourite(product.id);
              showToast(
                fav ? `Removed ${name} from favourites` : `Saved ${name} to favourites`,
                "info"
              );
            }}
            aria-label={fav ? `Remove ${name} from favourites` : `Save ${name} to favourites`}
            aria-pressed={fav}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-sm border bg-white/95 shadow-sm transition-transform active:scale-90",
              fav
                ? "border-accent-accessible text-accent-accessible"
                : "border-border text-ink-secondary hover:text-accent-accessible"
            )}
          >
            <Heart className={cn("h-4 w-4", fav && "fill-current")} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              toggleCompare(product.id);
              showToast(
                cmp ? `Removed ${name} from compare` : `Added ${name} to compare (up to 3)`,
                "info"
              );
            }}
            aria-label={cmp ? `Remove ${name} from compare` : `Compare ${name}`}
            aria-pressed={cmp}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-sm border bg-white/95 shadow-sm transition-transform active:scale-90",
              cmp
                ? "border-charcoal-900 bg-charcoal-900 text-white"
                : "border-border text-ink-secondary hover:text-ink"
            )}
          >
            <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          {categoryName ? (
            <p className="text-[11px] font-semibold tracking-wide text-accent-accessible uppercase">
              {categoryName}
            </p>
          ) : null}

          <h3 className="mt-1 font-display text-base font-bold leading-snug text-ink sm:text-lg">
            <Link
              href={`/products/${product.slug}`}
              className="hover:text-accent-accessible"
            >
              {name}
            </Link>
          </h3>

          {shortDesc ? (
            <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-ink-secondary sm:text-sm">
              {shortDesc}
            </p>
          ) : null}
        </div>

        <div className="mt-4 space-y-2.5 border-t border-border pt-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-ink">
              {formatPrice(product.price, product.price_label || t.common.requestQuote)}
            </span>
            <Link
              href={`/products/${product.slug}`}
              className="font-semibold text-accent-accessible hover:underline"
            >
              {t.common.viewDetails} →
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor={`qty-${product.id}-${view}`}>
              Quantity for {name}
            </label>
            <input
              id={`qty-${product.id}-${view}`}
              type="text"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              placeholder="Qty"
              className="min-h-10 w-16 shrink-0 rounded-sm border border-border-strong bg-canvas px-2 text-center text-base text-ink sm:text-sm"
            />
            <button
              type="button"
              onClick={() => {
                if (inBag) {
                  openDrawer();
                } else {
                  addItem(
                    {
                      productId: product.id,
                      slug: product.slug,
                      productName: product.name,
                      variantLabel: null,
                      imageUrl: primaryImage?.url ?? "",
                    },
                    qty.trim() || "1"
                  );
                  showToast(`Added ${name} to quotation basket`, "success");
                }
              }}
              className={cn(
                "flex min-h-10 flex-1 items-center justify-center gap-1 rounded-sm border px-2 text-xs font-semibold transition-colors",
                inBag
                  ? "border-emerald-700 bg-status-available-bg text-status-available-ink"
                  : "border-charcoal-900 bg-charcoal-900 text-white hover:bg-charcoal-800"
              )}
            >
              {inBag ? (
                <>
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>In Basket</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Add Quote</span>
                </>
              )}
            </button>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`WhatsApp enquiry for ${name}`}
              className="flex min-h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-accent-accessible text-white transition-colors hover:bg-accent-hover"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </article>

    <AnimatePresence>
      {quickOpen ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Quick preview of ${name}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => setQuickOpen(false)}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-charcoal-950/75 p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="grid max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-sm bg-surface shadow-2xl sm:grid-cols-2"
          >
            <div className="relative aspect-[4/3] bg-surface-muted sm:aspect-auto sm:min-h-[300px]">
              <SafeImage
                src={primaryImage?.url ?? ""}
                alt={primaryImage?.alt_text || name}
                fill
                sizes="(max-width: 639px) 100vw, 340px"
                className="object-cover"
              />
            </div>
            <div className="flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    {categoryName ? (
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-accent-accessible">
                        {categoryName}
                      </p>
                    ) : null}
                    <h3 className="mt-1 font-display text-xl font-bold text-ink">
                      {name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setQuickOpen(false)}
                    aria-label="Close quick preview"
                    className="flex h-9 w-9 shrink-0 items-center justify-center border border-border-strong hover:border-ink"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <p className="mt-3 text-sm leading-6 text-ink-secondary">
                  {shortDesc || pickLocalized(locale, product.description, product.description_mr, product.description_hi)}
                </p>
                <dl className="mt-4 space-y-1.5 border-t border-border pt-3 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-ink-muted">Material</dt>
                    <dd className="font-medium text-ink">{product.material || "Confirm on enquiry"}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-ink-muted">Dimensions</dt>
                    <dd className="font-medium text-ink">{product.dimensions || "Confirmed on enquiry"}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-ink-muted">Price</dt>
                    <dd className="font-semibold text-ink">
                      {formatPrice(product.price, product.price_label || t.common.requestQuote)}
                    </dd>
                  </div>
                </dl>
              </div>
              <div className="mt-5 flex flex-col gap-2">
                <Link
                  href={`/products/${product.slug}`}
                  onClick={() => setQuickOpen(false)}
                  className={buttonClasses({
                    variant: "primary",
                    size: "md",
                    className: "min-h-11 w-full font-sans text-sm tracking-normal normal-case",
                  })}
                >
                  Open Full Product Page
                </Link>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClasses({
                    variant: "outline",
                    size: "md",
                    className: "min-h-11 w-full font-sans text-sm tracking-normal normal-case",
                  })}
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Enquire on WhatsApp
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
    </>
  );
}
