"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { MessageCircle, Ruler } from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";
import { buttonClasses } from "@/components/ui/Button";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils/cn";
import type { Product, Product3DAsset } from "@/types/database";

type Unit = "cm" | "in" | "ft";

function formatUnit(cm: number | null | undefined, unit: Unit): string {
  if (!cm || cm <= 0) return "Contact owner for size details";
  if (unit === "cm") return `${cm.toFixed(1)} cm`;
  if (unit === "in") return `${(cm / 2.54).toFixed(1)} in`;
  return `${(cm / 30.48).toFixed(2)} ft`;
}

export function SizeCompareClient({
  products,
  assets,
  whatsappNumber,
}: {
  products: Product[];
  assets: Product3DAsset[];
  whatsappNumber: string;
}) {
  const [unit, setUnit] = useState<Unit>("cm");
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(() =>
    products.slice(0, 2).map((p) => p.slug)
  );

  const assetMap = useMemo(
    () => new Map(assets.map((a) => [a.product_slug, a])),
    [assets]
  );

  const toggleProduct = (slug: string) => {
    setSelectedSlugs((prev) => {
      if (prev.includes(slug)) {
        return prev.length > 1 ? prev.filter((s) => s !== slug) : prev;
      }
      if (prev.length >= 3) return [...prev.slice(1), slug];
      return [...prev, slug];
    });
  };

  const selected = products.filter((p) => selectedSlugs.includes(p.slug));
  const maxHeightCm = Math.max(
    1,
    ...selected.map((p) => assetMap.get(p.slug)?.height_cm ?? 0)
  );
  const hasAnyVerifiedHeight = selected.some(
    (p) => (assetMap.get(p.slug)?.height_cm ?? 0) > 0
  );

  const waHref = buildWhatsAppUrl(
    buildGeneralEnquiryMessage(
      `exact size details comparing: ${selected.map((p) => p.name).join(", ")}`
    ),
    whatsappNumber
  );

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-border bg-surface p-4">
        <div className="flex items-center gap-2 text-sm font-medium text-ink">
          <Ruler className="h-4 w-4 text-accent-accessible" aria-hidden="true" />
          Select 2–3 products to compare
        </div>
        <div className="inline-flex rounded-sm border border-border-strong bg-canvas p-0.5 text-xs">
          {(["cm", "in", "ft"] as const).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => setUnit(u)}
              className={cn(
                "min-h-9 rounded-sm px-3 font-semibold uppercase",
                unit === u ? "bg-charcoal-900 text-white" : "text-ink-secondary"
              )}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      {/* Product Selector Chips */}
      <div className="flex flex-wrap gap-2">
        {products.map((p) => {
          const active = selectedSlugs.includes(p.slug);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => toggleProduct(p.slug)}
              className={cn(
                "min-h-9 rounded-sm border px-3 text-xs font-medium",
                active
                  ? "border-accent-accessible bg-accent-soft text-accent-accessible"
                  : "border-border bg-surface text-ink-secondary hover:border-ink"
              )}
            >
              {p.name}
            </button>
          );
        })}
      </div>

      {/* Comparison Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {selected.map((p) => {
          const asset = assetMap.get(p.slug);
          const primaryImg = p.images.find((i) => i.is_primary) ?? p.images[0];
          const heightPct =
            hasAnyVerifiedHeight && asset?.height_cm
              ? Math.max(25, Math.round((asset.height_cm / maxHeightCm) * 100))
              : 100;

          return (
            <article
              key={p.id}
              className="flex flex-col rounded-sm border border-border bg-surface p-5"
            >
              <div className="flex h-48 items-end justify-center overflow-hidden rounded-sm bg-surface-muted p-3">
                <div
                  className="relative w-full overflow-hidden rounded-sm transition-all"
                  style={{ height: `${heightPct}%` }}
                >
                  <SafeImage
                    src={primaryImg?.url ?? ""}
                    alt={p.name}
                    fill
                    sizes="300px"
                    className="object-contain"
                  />
                </div>
              </div>
              <h2 className="mt-4 font-display text-lg font-bold text-ink">{p.name}</h2>
              <dl className="mt-3 space-y-2 border-t border-border pt-3 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">Height</dt>
                  <dd className="text-right font-medium text-ink">
                    {formatUnit(asset?.height_cm, unit)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">Width</dt>
                  <dd className="text-right font-medium text-ink">
                    {formatUnit(asset?.width_cm, unit)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">Depth</dt>
                  <dd className="text-right font-medium text-ink">
                    {formatUnit(asset?.depth_cm, unit)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">Diameter</dt>
                  <dd className="text-right font-medium text-ink">
                    {formatUnit(asset?.diameter_cm, unit)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">Weight</dt>
                  <dd className="text-right font-medium text-ink">
                    {asset?.weight_kg ? `${asset.weight_kg} kg` : "Contact owner"}
                  </dd>
                </div>
              </dl>
              <Link
                href={`/products/${p.slug}`}
                className="mt-4 text-center text-xs font-semibold text-accent-accessible hover:underline"
              >
                View Product Details →
              </Link>
            </article>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-border bg-surface p-4 text-xs text-ink-secondary">
        <p>
          Dimensions are never estimated from photographs. Unverified measurements
          display &ldquo;Contact owner for size details&rdquo;.
        </p>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses({ variant: "primary", size: "sm" })}
        >
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          Share Comparison on WhatsApp
        </a>
      </div>
    </div>
  );
}
