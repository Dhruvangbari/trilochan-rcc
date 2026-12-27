"use client";

import Link from "next/link";
import {
  Check,
  GitCompareArrows,
  Heart,
  MessageCircle,
  Plus,
} from "lucide-react";
import { useState } from "react";
import { SafeImage } from "@/components/ui/SafeImage";
import { Badge } from "@/components/ui/Badge";
import { useLanguage } from "@/hooks/useLanguage";
import { useQuoteBag } from "@/hooks/useQuoteBag";
import { formatPrice, pickLocalized } from "@/lib/utils/format";
import { buildProductEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils/cn";
import type { Product } from "@/types/database";

export function ProductCard({
  product,
  whatsappNumber,
  view = "grid",
}: {
  product: Product;
  whatsappNumber: string;
  view?: "grid" | "list";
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
    <article
      className={cn(
        "group flex h-full overflow-hidden rounded-sm border border-border bg-surface transition-colors hover:border-border-strong",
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
            loading="lazy"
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

        {/* Top-right Favourite & Compare icon toggles */}
        <div className="absolute right-2 top-2 flex gap-1.5">
          <button
            type="button"
            onClick={() => toggleFavourite(product.id)}
            aria-label={fav ? `Remove ${name} from favourites` : `Save ${name} to favourites`}
            aria-pressed={fav}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-sm border bg-white/95 shadow-sm transition-colors",
              fav
                ? "border-accent-accessible text-accent-accessible"
                : "border-border text-ink-secondary hover:text-accent-accessible"
            )}
          >
            <Heart className={cn("h-4 w-4", fav && "fill-current")} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(product.id)}
            aria-label={cmp ? `Remove ${name} from compare` : `Compare ${name}`}
            aria-pressed={cmp}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-sm border bg-white/95 shadow-sm transition-colors",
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
  );
}
