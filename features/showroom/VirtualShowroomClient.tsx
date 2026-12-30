"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  Camera,
  Maximize2,
  MessageCircle,
  Navigation,
  Pause,
  Phone,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Box,
} from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";
import { buttonClasses } from "@/components/ui/Button";
import { AnalyticsPing, trackShowroomEvent } from "@/components/ui/AnalyticsPing";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { buildProductEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils/cn";
import type { Product3DAsset } from "@/types/database";
import {
  SHOWROOM_ENVIRONMENTS,
  SHOWROOM_ITEMS,
  type ShowroomEnvironment,
  type ShowroomModelKind,
} from "./showroom-catalog";

const ShowroomCanvas = dynamic(
  () => import("./ShowroomCanvas").then((m) => m.ShowroomCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-surface-muted text-sm text-ink-muted">
        Loading interactive 3D preview…
      </div>
    ),
  }
);

export function VirtualShowroomClient({
  whatsappNumber,
  phoneDisplay,
  phoneE164,
  mapsUrl,
  address,
  assets = [],
  initialCategory = "pot",
}: {
  whatsappNumber: string;
  phoneDisplay: string;
  phoneE164: string;
  mapsUrl: string;
  address: string;
  assets?: Product3DAsset[];
  initialCategory?: ShowroomModelKind;
}) {
  const reduced = useReducedMotionSafe();
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [selectedId, setSelectedId] = useState<ShowroomModelKind>(initialCategory);
  const item =
    SHOWROOM_ITEMS.find((i) => i.id === selectedId) ?? SHOWROOM_ITEMS[0];
  const matchedAsset =
    assets.find((a) => a.product_slug === item.productSlug) ?? null;
  const hasRealModel = Boolean(matchedAsset?.glb_url);
  const arReady = Boolean(
    matchedAsset?.ar_enabled && (matchedAsset?.usdz_url || matchedAsset?.glb_url)
  );

  const [finishId, setFinishId] = useState(item.finishes[0].id);
  const finish =
    item.finishes.find((f) => f.id === finishId) ?? item.finishes[0];

  const [viewMode, setViewMode] = useState<"3d" | "photo">("3d");
  const [environment, setEnvironment] = useState<ShowroomEnvironment>("studio");
  const [autoRotate, setAutoRotate] = useState(!reduced);
  const [resetTick, setResetTick] = useState(0);
  const [zoomStep, setZoomStep] = useState({ n: 0, delta: 1 });

  // Interactive Compound Wall configuration
  const [wallDecorative, setWallDecorative] = useState(true);
  const [wallHeight, setWallHeight] = useState(1.6);
  const [wallBays, setWallBays] = useState(2);

  const selectCategory = (id: ShowroomModelKind) => {
    setSelectedId(id);
    const next = SHOWROOM_ITEMS.find((i) => i.id === id) ?? SHOWROOM_ITEMS[0];
    setFinishId(next.finishes[0].id);
    setResetTick((t) => t + 1);
  };

  const handleFullscreen = () => {
    if (!stageRef.current) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (stageRef.current.requestFullscreen) {
      void stageRef.current.requestFullscreen();
    }
  };

  const waHref = buildWhatsAppUrl(
    buildProductEnquiryMessage({
      productName: item.title,
      variantLabel:
        item.id === "wall"
          ? `${wallDecorative ? "Decorative" : "Plain"} · ${finish.label} (preview)`
          : `${finish.label} (3D showroom preview)`,
    }),
    whatsappNumber
  );

  const photoFallback = (
    <div className="relative flex h-full w-full items-center justify-center bg-surface-muted">
      <SafeImage
        src={item.realPhotoUrl}
        alt={item.realPhotoAlt}
        fill
        sizes="(max-width: 1024px) 100vw, 66vw"
        className="object-contain p-4"
      />
      <p className="absolute bottom-3 left-3 right-3 rounded-sm bg-charcoal-900/90 px-3 py-2 text-center text-xs text-white">
        3D preview unavailable on this device — showing the real product photograph.
      </p>
    </div>
  );

  return (
    <div className="space-y-6">
      <AnalyticsPing eventType="showroom_3d_view" path="/showroom" label={item.categoryName} />
      {/* Category Selector Tabs */}
      <div
        role="tablist"
        aria-label="3D Showroom product categories"
        className="flex flex-wrap gap-2"
      >
        {SHOWROOM_ITEMS.map((entry) => (
          <button
            key={entry.id}
            role="tab"
            type="button"
            aria-selected={entry.id === selectedId}
            onClick={() => selectCategory(entry.id)}
            className={cn(
              "min-h-10 rounded-sm border px-3.5 text-xs font-semibold transition-colors sm:text-sm",
              entry.id === selectedId
                ? "border-charcoal-900 bg-charcoal-900 text-white"
                : "border-border-strong bg-surface text-ink-secondary hover:border-ink hover:text-ink"
            )}
          >
            {entry.categoryName}
          </button>
        ))}
      </div>

      {/* Main Showroom Stage + Controls */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* 3D Canvas / Real Photo Stage */}
        <div
          ref={stageRef}
          className="relative flex flex-col overflow-hidden rounded-sm border border-border-strong bg-surface lg:col-span-8"
        >
          {/* Top bar: Mode Switch + Honest Approximate Label */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-3.5 py-2.5">
            <div className="inline-flex rounded-sm border border-border-strong bg-canvas p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("3d")}
                className={cn(
                  "inline-flex min-h-9 items-center gap-1.5 rounded-sm px-3 text-xs font-semibold",
                  viewMode === "3d"
                    ? "bg-charcoal-900 text-white"
                    : "text-ink-secondary hover:text-ink"
                )}
              >
                <Box className="h-3.5 w-3.5" aria-hidden="true" />
                3D Preview
              </button>
              <button
                type="button"
                onClick={() => setViewMode("photo")}
                className={cn(
                  "inline-flex min-h-9 items-center gap-1.5 rounded-sm px-3 text-xs font-semibold",
                  viewMode === "photo"
                    ? "bg-charcoal-900 text-white"
                    : "text-ink-secondary hover:text-ink"
                )}
              >
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                Real Photo
              </button>
            </div>

            <span className="rounded-sm bg-accent-soft px-2.5 py-1 text-[11px] font-semibold text-accent-accessible">
              {viewMode === "3d"
                ? hasRealModel
                  ? "Owner-Uploaded 3D Model"
                  : "Approximate 3D Preview — Illustrative Only"
                : "Actual Yard Photograph"}
            </span>
          </div>

          {/* Interactive viewport */}
          <div className="relative h-[360px] w-full sm:h-[460px] lg:h-[520px]">
            {viewMode === "3d" ? (
              <ShowroomCanvas
                kind={item.id}
                color={finish.hex}
                trimColor={finish.trimHex}
                environment={environment}
                autoRotate={autoRotate}
                resetTick={resetTick}
                zoomStep={zoomStep}
                wallBays={wallBays}
                wallHeight={wallHeight}
                wallDecorative={wallDecorative}
                glbUrl={matchedAsset?.glb_url ?? null}
                fallback={photoFallback}
              />
            ) : (
              <div className="relative h-full w-full bg-surface-muted">
                <SafeImage
                  src={item.realPhotoUrl}
                  alt={item.realPhotoAlt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-contain p-4"
                />
              </div>
            )}
          </div>

          {/* Simple bottom controls */}
          {viewMode === "3d" ? (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-canvas px-3.5 py-2.5">
              <p className="text-xs text-ink-muted">
                Drag to rotate 360° · Pinch or scroll to zoom
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  aria-label={autoRotate ? "Pause rotation" : "Start rotation"}
                  className="inline-flex min-h-9 items-center gap-1 rounded-sm border border-border-strong bg-surface px-2.5 text-xs font-medium text-ink hover:border-ink"
                >
                  {autoRotate ? (
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">{autoRotate ? "Pause" : "Rotate"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setZoomStep((z) => ({ n: z.n + 1, delta: 0.82 }))}
                  aria-label="Zoom in"
                  className="flex h-9 w-9 items-center justify-center rounded-sm border border-border-strong bg-surface text-ink hover:border-ink"
                >
                  <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomStep((z) => ({ n: z.n + 1, delta: 1.22 }))}
                  aria-label="Zoom out"
                  className="flex h-9 w-9 items-center justify-center rounded-sm border border-border-strong bg-surface text-ink hover:border-ink"
                >
                  <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setResetTick((t) => t + 1)}
                  aria-label="Reset camera view"
                  className="flex h-9 w-9 items-center justify-center rounded-sm border border-border-strong bg-surface text-ink hover:border-ink"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleFullscreen}
                  aria-label="Toggle fullscreen"
                  className="flex h-9 w-9 items-center justify-center rounded-sm border border-border-strong bg-surface text-ink hover:border-ink"
                >
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : null}
        </div>

        {/* Right Info & Customization Panel */}
        <aside className="flex flex-col justify-between gap-5 rounded-sm border border-border bg-surface p-5 lg:col-span-4">
          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-accent-accessible">
                {item.categoryName}
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-ink">
                {item.title}
              </h2>
              <p className="mt-1.5 text-sm leading-6 text-ink-secondary">
                {item.subtitle}
              </p>
            </div>

            {/* Real photo thumbnail comparison */}
            <button
              type="button"
              onClick={() => setViewMode((m) => (m === "3d" ? "photo" : "3d"))}
              className="flex w-full items-center gap-3 rounded-sm border border-border bg-canvas p-2.5 text-left transition-colors hover:border-ink"
            >
              <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-sm bg-surface-muted">
                <SafeImage
                  src={item.realPhotoUrl}
                  alt={item.realPhotoAlt}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div className="text-xs">
                <p className="font-semibold text-ink">
                  {viewMode === "3d" ? "Compare with Real Photo" : "Switch Back to 3D Preview"}
                </p>
                <p className="mt-0.5 text-ink-muted">Tap to toggle view</p>
              </div>
            </button>

            {/* Finish Swatches */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                Illustrative Finish: <span className="text-ink">{finish.label}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {item.finishes.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFinishId(f.id)}
                    aria-label={f.label}
                    className={cn(
                      "flex min-h-10 items-center gap-2 rounded-sm border px-2.5 text-xs font-medium",
                      f.id === finishId
                        ? "border-charcoal-900 bg-canvas text-ink"
                        : "border-border text-ink-secondary hover:border-ink"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 rounded-full border border-black/15"
                      style={{ backgroundColor: f.hex }}
                    />
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Compound Wall Interactive Controls */}
            {item.id === "wall" ? (
              <div className="space-y-3 rounded-sm border border-border bg-canvas p-3.5 text-xs">
                <p className="font-bold uppercase tracking-wide text-ink">
                  Wall Preview Options
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setWallDecorative(false)}
                    className={cn(
                      "min-h-9 flex-1 rounded-sm border px-2 font-semibold",
                      !wallDecorative
                        ? "border-charcoal-900 bg-charcoal-900 text-white"
                        : "border-border-strong bg-surface text-ink-secondary"
                    )}
                  >
                    Plain Design
                  </button>
                  <button
                    type="button"
                    onClick={() => setWallDecorative(true)}
                    className={cn(
                      "min-h-9 flex-1 rounded-sm border px-2 font-semibold",
                      wallDecorative
                        ? "border-charcoal-900 bg-charcoal-900 text-white"
                        : "border-border-strong bg-surface text-ink-secondary"
                    )}
                  >
                    Decorative Top
                  </button>
                </div>
                <label className="block">
                  <span className="mb-1 flex justify-between font-medium text-ink-secondary">
                    <span>Preview Sections (Bays)</span>
                    <strong>{wallBays}</strong>
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={4}
                    step={1}
                    value={wallBays}
                    onChange={(e) => setWallBays(Number(e.target.value))}
                    className="w-full accent-accent-accessible"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 flex justify-between font-medium text-ink-secondary">
                    <span>Preview Height (Illustrative)</span>
                    <strong>{wallHeight.toFixed(1)}×</strong>
                  </span>
                  <input
                    type="range"
                    min={1.2}
                    max={2.1}
                    step={0.3}
                    value={wallHeight}
                    onChange={(e) => setWallHeight(Number(e.target.value))}
                    className="w-full accent-accent-accessible"
                  />
                </label>
              </div>
            ) : null}

            {/* Environment Switch */}
            {viewMode === "3d" ? (
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  Scene Setting
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {SHOWROOM_ENVIRONMENTS.map((env) => (
                    <button
                      key={env.id}
                      type="button"
                      onClick={() => setEnvironment(env.id)}
                      className={cn(
                        "min-h-9 rounded-sm border px-2 text-xs font-medium",
                        environment === env.id
                          ? "border-charcoal-900 bg-charcoal-900 text-white"
                          : "border-border text-ink-secondary hover:border-ink"
                      )}
                    >
                      {env.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <p className="rounded-sm bg-canvas p-3 text-xs leading-5 text-ink-secondary">
              {item.note}
            </p>
          </div>

          {/* Direct Shop Visit & Enquiry Actions */}
          <div className="space-y-2 border-t border-border pt-4">
            {arReady && matchedAsset?.usdz_url ? (
              <a
                href={matchedAsset.usdz_url}
                rel="ar"
                onClick={() => trackShowroomEvent("ar_launch", "/showroom", item.title)}
                className={buttonClasses({
                  variant: "primary",
                  size: "md",
                  className: "min-h-11 w-full font-sans text-sm tracking-normal normal-case",
                })}
              >
                <Box className="h-4 w-4" aria-hidden="true" />
                View in Your Space (AR)
              </a>
            ) : arReady && matchedAsset?.glb_url ? (
              <a
                href={`https://arvr.google.com/scene-viewer/1.0?file=${encodeURIComponent(
                  matchedAsset.glb_url
                )}&mode=ar_only`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackShowroomEvent("ar_launch", "/showroom", item.title)}
                className={buttonClasses({
                  variant: "primary",
                  size: "md",
                  className: "min-h-11 w-full font-sans text-sm tracking-normal normal-case",
                })}
              >
                <Box className="h-4 w-4" aria-hidden="true" />
                View in Your Space (AR)
              </a>
            ) : (
              <p className="rounded-sm border border-dashed border-border-strong bg-canvas px-3 py-2 text-center text-[11px] text-ink-muted">
                AR placement unlocks once an authorized scale-verified 3D model is uploaded by the owner.
              </p>
            )}

            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses({
                variant: "dark",
                size: "md",
                className: "min-h-11 w-full font-sans text-sm tracking-normal normal-case",
              })}
            >
              <Navigation className="h-4 w-4" aria-hidden="true" />
              Visit Our Shop (Directions)
            </a>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={`tel:${phoneE164}`}
                className={buttonClasses({
                  variant: "outline",
                  size: "sm",
                  className: "min-h-11 w-full font-sans text-xs tracking-normal normal-case",
                })}
              >
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                Call Owner
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses({
                  variant: "primary",
                  size: "sm",
                  className: "min-h-11 w-full font-sans text-xs tracking-normal normal-case",
                })}
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                WhatsApp
              </a>
            </div>
            <Link
              href={`/products/${item.productSlug}`}
              className="block pt-1 text-center text-xs font-semibold text-accent-accessible hover:underline"
            >
              Open Real Product Page →
            </Link>
            <p className="text-center text-[11px] text-ink-muted">
              {phoneDisplay} · {address}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
