"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Camera,
  Download,
  FileText,
  GitCompareArrows,
  Info,
  Layers,
  Link2,
  Maximize2,
  MessageCircle,
  Navigation,
  Pause,
  Phone,
  Play,
  QrCode,
  RotateCcw,
  Ruler,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";
import { buttonClasses } from "@/components/ui/Button";
import { AnalyticsPing, trackShowroomEvent } from "@/components/ui/AnalyticsPing";
import { useLanguage } from "@/hooks/useLanguage";
import { useQuoteBag } from "@/hooks/useQuoteBag";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { useToast } from "@/hooks/useToast";
import {
  formatDimension,
  formatWeightKg,
  getDimensionLabel,
  type DimensionUnit,
} from "@/lib/utils/units";
import { buildProductEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils/cn";
import type { Product3DAsset } from "@/types/database";
import type { GraphicsQualitySetting } from "./pbr-textures";
import { ShowroomComparePanel } from "./ShowroomComparePanel";
import {
  SHOWROOM_ENVIRONMENTS,
  SHOWROOM_ITEMS,
  type CameraPreset,
  type InspectionMode,
  type ShowroomEnvironment,
  type ShowroomHotspot,
  type ShowroomModelKind,
} from "./showroom-catalog";

const ShowroomCanvas = dynamic(
  () => import("./ShowroomCanvas").then((m) => m.ShowroomCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-surface-muted text-sm text-ink-muted">
        Loading 3D studio…
      </div>
    ),
  }
);

const RECENT_3D_KEY = "trilochan_recent_3d";

const CAMERA_PRESETS: Array<{ id: CameraPreset; label: string }> = [
  { id: "isometric", label: "Iso" },
  { id: "front", label: "Front" },
  { id: "rear", label: "Rear" },
  { id: "left", label: "Left" },
  { id: "right", label: "Right" },
  { id: "top", label: "Top" },
];

export function VirtualShowroomClient({
  whatsappNumber,
  phoneDisplay,
  phoneE164,
  mapsUrl,
  address,
  assets = [],
  initialCategory = "spiral-pot",
}: {
  whatsappNumber: string;
  phoneDisplay: string;
  phoneE164: string;
  mapsUrl: string;
  address: string;
  assets?: Product3DAsset[];
  initialCategory?: ShowroomModelKind;
}) {
  const { locale } = useLanguage();
  const { showToast } = useToast();
  const { addItem, openDrawer } = useQuoteBag();
  useReducedMotionSafe();

  const stageRef = useRef<HTMLDivElement | null>(null);
  const captureFnRef = useRef<(() => string | null) | null>(null);

  const [selectedId, setSelectedId] = useState<ShowroomModelKind>(initialCategory);
  const item =
    SHOWROOM_ITEMS.find((i) => i.id === selectedId) ?? SHOWROOM_ITEMS[0];
  const matchedAsset =
    assets.find((a) => a.product_slug === item.productSlug) ?? null;

  // Owner finishes override defaults only when configured
  const finishes = useMemo(
    () =>
      matchedAsset?.finishes_json && matchedAsset.finishes_json.length > 0
        ? matchedAsset.finishes_json
        : item.finishes,
    [matchedAsset, item.finishes]
  );

  const [finishId, setFinishId] = useState(finishes[0].id);
  const finish = finishes.find((f) => f.id === finishId) ?? finishes[0];

  const hotspots = useMemo(
    () =>
      matchedAsset?.hotspots_json && matchedAsset.hotspots_json.length > 0
        ? matchedAsset.hotspots_json
        : item.defaultHotspots,
    [matchedAsset, item.defaultHotspots]
  );

  const [mode, setMode] = useState<InspectionMode>("realistic");
  const [environment, setEnvironment] = useState<ShowroomEnvironment>("white-studio");
  const [quality, setQuality] = useState<GraphicsQualitySetting>("auto");
  const [unit, setUnit] = useState<DimensionUnit>("cm");
  const [preset, setPreset] = useState<CameraPreset>("isometric");
  // Default to static on-demand rendering so mobile GPUs stay cool & instant
  const [autoRotate, setAutoRotate] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const [zoomStep, setZoomStep] = useState({ n: 0, delta: 1 });

  // Scale reference toggles
  const [showHuman, setShowHuman] = useState(false);
  const [showDoor, setShowDoor] = useState(false);
  const [showRuler, setShowRuler] = useState(false);
  const [showGrid, setShowGrid] = useState(false);

  // Hotspots state
  const [showHotspots, setShowHotspots] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<ShowroomHotspot | null>(null);

  // Compound wall preview controls
  const [wallBays, setWallBays] = useState(2);
  const [wallHeight, setWallHeight] = useState(1.6);

  // Guided quick tour step indicator
  const [tourStep, setTourStep] = useState<number | null>(null);

  // Recently viewed 3D product IDs
  const [recentIds, setRecentIds] = useState<ShowroomModelKind[]>([]);

  // Restore deep-link query params (?item=&finish=) & recently viewed
  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const qItem = sp.get("item") as ShowroomModelKind | null;
      const qFinish = sp.get("finish");
      if (qItem && SHOWROOM_ITEMS.some((i) => i.id === qItem)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSelectedId(qItem);
      }
      if (qFinish) setFinishId(qFinish);
      const raw = window.localStorage.getItem(RECENT_3D_KEY);
      if (raw) setRecentIds(JSON.parse(raw) as ShowroomModelKind[]);
    } catch {
      // Safe fallback if storage/search unavailable
    }
  }, []);

  const isWall = item.id === "wall-plain" || item.id === "wall-decorative";
  const hasRealModel = Boolean(matchedAsset?.glb_url);
  const isVerifiedModel = Boolean(matchedAsset?.is_verified_model && hasRealModel);
  const hasVerifiedDim = Boolean(
    matchedAsset?.height_cm ||
      matchedAsset?.width_cm ||
      matchedAsset?.depth_cm ||
      matchedAsset?.diameter_cm
  );
  const arReady = Boolean(
    matchedAsset?.ar_enabled &&
      hasVerifiedDim &&
      (matchedAsset?.usdz_url || matchedAsset?.glb_url)
  );

  // Collect ONLY verified applicable dimensions
  const verifiedDimensionRows = item.applicableDimensions
    .map((key) => ({
      key,
      label: getDimensionLabel(key, locale),
      value: formatDimension(matchedAsset?.[key], unit),
    }))
    .filter((r): r is { key: typeof r.key; label: string; value: string } => Boolean(r.value));
  const verifiedWeight = formatWeightKg(matchedAsset?.weight_kg);

  const selectProduct = (id: ShowroomModelKind) => {
    const next = SHOWROOM_ITEMS.find((i) => i.id === id) ?? SHOWROOM_ITEMS[0];
    setSelectedId(id);
    setFinishId(next.finishes[0].id);
    setActiveHotspot(null);
    setPreset("isometric");
    setResetTick((t) => t + 1);
    if (mode === "exploded" && !next.supportsExploded) {
      setMode("realistic");
    }
    setRecentIds((prev) => {
      const updated = [id, ...prev.filter((rid) => rid !== id)].slice(0, 5);
      try {
        window.localStorage.setItem(RECENT_3D_KEY, JSON.stringify(updated));
      } catch {
        // Ignore quota errors
      }
      return updated;
    });
  };

  const handleGuidedTour = () => {
    const steps: Array<{ mode: InspectionMode; preset: CameraPreset; hotspots: boolean; note: string }> = [
      { mode: "realistic", preset: "isometric", hotspots: false, note: "Step 1/4: Realistic PBR concrete preview" },
      { mode: "measurements", preset: "front", hotspots: false, note: "Step 2/4: Verified measurements check" },
      { mode: "realistic", preset: "isometric", hotspots: true, note: "Step 3/4: Tap numbered component hotspots" },
      { mode: "photo", preset: "isometric", hotspots: false, note: "Step 4/4: Compare against actual yard photograph" },
    ];
    const nextIdx = tourStep === null ? 0 : (tourStep + 1) % steps.length;
    const s = steps[nextIdx];
    setTourStep(nextIdx);
    setMode(s.mode);
    setPreset(s.preset);
    setShowHotspots(s.hotspots);
    setAutoRotate(false);
    setResetTick((t) => t + 1);
    showToast(s.note, "info");
  };

  const handleFullscreen = () => {
    if (!stageRef.current) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (stageRef.current.requestFullscreen) {
      void stageRef.current.requestFullscreen();
    }
  };

  const handleDownloadPng = () => {
    const dataUrl = captureFnRef.current?.();
    if (!dataUrl) {
      showToast("Switch to a 3D view mode to download a PNG snapshot.", "info");
      return;
    }
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `trilochan-rcc-${item.id}-${finish.id}.png`;
    a.click();
    showToast("3D preview PNG downloaded!", "success");
  };

  const handleDownloadSummary = () => {
    const lines = [
      "TRILOCHAN RCC — PRODUCT SUMMARY SHEET",
      "Boisar East, Chilhar Road, Palghar, Maharashtra",
      `Contact: S.K. Gharat (${phoneDisplay})`,
      "--------------------------------------------------",
      `Product: ${item.title}`,
      `Category: ${item.categoryName}`,
      `Selected Finish (Illustrative): ${finish.label}`,
      `Model Status: ${
        isVerifiedModel
          ? "Owner-verified 3D model"
          : "Procedural approximation preview (illustrative only — NOT dimensionally exact from photo)"
      }`,
      "",
      `MEASUREMENTS (Display unit: ${unit}):`,
      ...(verifiedDimensionRows.length > 0
        ? verifiedDimensionRows.map((r) => `- ${r.label}: ${r.value}`)
        : ["- Contact owner for exact verified measurements."]),
      ...(verifiedWeight ? [`- Weight: ${verifiedWeight}`] : []),
      "",
      "NOTE: Visit our Boisar East shop to confirm exact finish, strength, stock, and pricing.",
      `Link: ${window.location.origin}/showroom?item=${item.id}&finish=${finish.id}`,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `trilochan-rcc-${item.id}-summary.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Product summary sheet downloaded.", "success");
  };

  const handleCopyShareLink = async () => {
    const shareUrl = `${window.location.origin}/showroom?item=${item.id}&finish=${finish.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("Shareable 3D configuration link copied!", "success");
    } catch {
      showToast("Could not copy automatically.", "info");
    }
  };

  const handleSaveShortlist = () => {
    addItem(
      {
        productId: `showroom-${item.id}`,
        slug: item.productSlug,
        productName: item.title,
        variantLabel: `${finish.label} (3D configurator)`,
        imageUrl: item.realPhotoUrl,
      },
      "1"
    );
    showToast(`Saved ${item.title} to Visit Shortlist`, "success");
    openDrawer();
  };

  const waHref = buildWhatsAppUrl(
    buildProductEnquiryMessage({
      productName: item.title,
      variantLabel: isWall
        ? `${item.id === "wall-decorative" ? "Decorative" : "Plain"} · ${finish.label} (3D preview)`
        : `${finish.label} (3D configurator preview)`,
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
      <AnalyticsPing eventType="showroom_3d_view" path="/showroom" label={item.title} />

      {/* Mobile Swipeable Product Strip (< lg) */}
      <div className="flex gap-2 overflow-x-auto pb-2 lg:hidden">
        {SHOWROOM_ITEMS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => selectProduct(entry.id)}
            className={cn(
              "min-h-10 shrink-0 rounded-sm border px-3 text-xs font-semibold",
              entry.id === selectedId
                ? "border-charcoal-900 bg-charcoal-900 text-white"
                : "border-border-strong bg-surface text-ink-secondary"
            )}
          >
            {entry.title}
          </button>
        ))}
      </div>

      {/* Mode Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-border bg-surface p-2.5">
        <div
          role="tablist"
          aria-label="3D Inspection Modes"
          className="flex flex-wrap gap-1.5"
        >
          {[
            { id: "realistic" as const, label: "Realistic", icon: Box },
            { id: "measurements" as const, label: "Measurements", icon: Ruler },
            { id: "material" as const, label: "Close-up", icon: Sparkles },
            { id: "wireframe" as const, label: "Wireframe", icon: Layers },
            ...(item.supportsExploded
              ? [{ id: "exploded" as const, label: "Exploded", icon: Layers }]
              : []),
            { id: "compare" as const, label: "Compare (3)", icon: GitCompareArrows },
            { id: "photo" as const, label: "Real Photos", icon: Camera },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={mode === id}
              onClick={() => {
                setMode(id);
                if (id === "material") setAutoRotate(false);
                if (id === "measurements") setAutoRotate(false);
              }}
              className={cn(
                "inline-flex min-h-9 items-center gap-1.5 rounded-sm border px-2.5 text-xs font-semibold transition-colors",
                mode === id
                  ? "border-charcoal-900 bg-charcoal-900 text-white"
                  : "border-border bg-canvas text-ink-secondary hover:border-ink hover:text-ink"
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleGuidedTour}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-sm border border-accent-accessible bg-accent-soft px-3 text-xs font-semibold text-accent-accessible hover:bg-accent-accessible hover:text-white"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          {tourStep === null ? "Guided Tour" : `Next Tour Step (${tourStep + 1}/4)`}
        </button>
      </div>

      {/* Compare Mode (Full Width Side-by-Side Synced 3D) */}
      {mode === "compare" ? (
        <ShowroomComparePanel
          assets={assets}
          environment={environment}
          unit={unit}
          locale={locale}
          defaultKind={item.id}
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Desktop Product Selection Sidebar (2 cols) */}
          <aside className="hidden max-h-[680px] overflow-y-auto rounded-sm border border-border bg-surface p-2.5 lg:col-span-2 lg:block">
            <p className="px-2 pb-2 text-[11px] font-bold uppercase tracking-wide text-ink-muted">
              13 Products
            </p>
            <div className="space-y-1">
              {SHOWROOM_ITEMS.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => selectProduct(entry.id)}
                  className={cn(
                    "w-full rounded-sm px-2.5 py-2 text-left text-xs font-medium transition-colors",
                    entry.id === selectedId
                      ? "bg-charcoal-900 font-semibold text-white"
                      : "text-ink-secondary hover:bg-canvas hover:text-ink"
                  )}
                >
                  <span className="block truncate">{entry.title}</span>
                  <span className="block truncate text-[10px] opacity-70">
                    {entry.categoryName}
                  </span>
                </button>
              ))}
            </div>
          </aside>

          {/* Main 3D Stage (6 cols on lg) */}
          <div
            ref={stageRef}
            className="relative flex flex-col overflow-hidden rounded-sm border border-border-strong bg-surface lg:col-span-6"
          >
            {/* Stage Status Banner */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-3 py-2 text-[11px]">
              <span
                className={cn(
                  "rounded-sm px-2 py-0.5 font-semibold",
                  isVerifiedModel
                    ? "bg-emerald-100 text-emerald-900"
                    : "bg-accent-soft text-accent-accessible"
                )}
              >
                {mode === "photo"
                  ? "Actual Yard Photograph"
                  : isVerifiedModel
                    ? "Owner-Verified 3D Model"
                    : "Procedural Preview — Illustrative Only"}
              </span>

              <div className="flex items-center gap-1.5">
                <label className="sr-only" htmlFor="quality-select">
                  Graphics quality
                </label>
                <select
                  id="quality-select"
                  value={quality}
                  onChange={(e) => setQuality(e.target.value as GraphicsQualitySetting)}
                  className="min-h-7 rounded-sm border border-border-strong bg-canvas px-1.5 text-[11px] font-medium text-ink"
                >
                  <option value="auto">Auto Quality</option>
                  <option value="low">Low GPU</option>
                  <option value="medium">Balanced</option>
                  <option value="high">High PBR</option>
                </select>
              </div>
            </div>

            {/* Canvas or Real Photo */}
            <div className="relative h-[360px] w-full sm:h-[440px] lg:h-[500px]">
              {mode === "photo" ? (
                <div className="relative h-full w-full bg-surface-muted">
                  <SafeImage
                    src={item.realPhotoUrl}
                    alt={item.realPhotoAlt}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-contain p-4"
                  />
                </div>
              ) : (
                <ShowroomCanvas
                  kind={item.id}
                  color={finish.hex}
                  trimColor={finish.trimHex}
                  environment={environment}
                  quality={quality}
                  autoRotate={autoRotate}
                  wireframe={mode === "wireframe"}
                  exploded={mode === "exploded"}
                  materialCloseUp={mode === "material"}
                  showMeasurements={mode === "measurements"}
                  showHotspots={showHotspots}
                  hotspots={hotspots}
                  activeHotspotId={activeHotspot?.id ?? null}
                  onSelectHotspot={setActiveHotspot}
                  showHuman={showHuman}
                  showDoor={showDoor}
                  showRuler={showRuler}
                  showGrid={showGrid}
                  unit={unit}
                  locale={locale}
                  asset={matchedAsset}
                  nominalHeightM={item.nominalHeightM}
                  nominalWidthM={item.nominalWidthM}
                  nominalDepthM={item.nominalDepthM}
                  preset={preset}
                  resetTick={resetTick}
                  zoomStep={zoomStep}
                  wallBays={wallBays}
                  wallHeight={wallHeight}
                  onCaptureReady={(fn) => {
                    captureFnRef.current = fn;
                  }}
                  fallback={photoFallback}
                />
              )}

              {/* Active Hotspot Detail Overlay */}
              {activeHotspot && showHotspots && mode !== "photo" ? (
                <div className="absolute bottom-3 left-3 right-3 z-20 rounded-sm border border-border bg-surface/95 p-3 shadow-lg sm:right-auto sm:max-w-xs">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-bold text-ink">{activeHotspot.title}</p>
                    <button
                      type="button"
                      onClick={() => setActiveHotspot(null)}
                      className="text-[11px] text-ink-muted hover:text-ink"
                    >
                      Close
                    </button>
                  </div>
                  <p className="mt-1 text-[11px] leading-4 text-ink-secondary">
                    {activeHotspot.description}
                  </p>
                </div>
              ) : null}
            </div>

            {/* Camera Presets & Stage Controls Toolbar */}
            {mode !== "photo" ? (
              <div className="space-y-2 border-t border-border bg-canvas px-3 py-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1">
                    {CAMERA_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setPreset(p.id);
                          setAutoRotate(false);
                          setResetTick((t) => t + 1);
                        }}
                        className={cn(
                          "min-h-8 rounded-sm border px-2 text-[11px] font-semibold",
                          preset === p.id
                            ? "border-charcoal-900 bg-charcoal-900 text-white"
                            : "border-border-strong bg-surface text-ink-secondary hover:text-ink"
                        )}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-1">
                    <button
                      type="button"
                      onClick={() => setShowHotspots((v) => !v)}
                      aria-pressed={showHotspots}
                      className={cn(
                        "inline-flex min-h-8 items-center gap-1 rounded-sm border px-2 text-[11px] font-semibold",
                        showHotspots
                          ? "border-accent-accessible bg-accent-soft text-accent-accessible"
                          : "border-border-strong bg-surface text-ink"
                      )}
                    >
                      <Info className="h-3 w-3" aria-hidden="true" />
                      Pins
                    </button>
                    <button
                      type="button"
                      onClick={() => setAutoRotate((v) => !v)}
                      aria-label={autoRotate ? "Pause rotation" : "Start rotation"}
                      className="flex h-8 w-8 items-center justify-center rounded-sm border border-border-strong bg-surface text-ink"
                    >
                      {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoomStep((z) => ({ n: z.n + 1, delta: 0.8 }))}
                      aria-label="Zoom in"
                      className="flex h-8 w-8 items-center justify-center rounded-sm border border-border-strong bg-surface text-ink"
                    >
                      <ZoomIn className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoomStep((z) => ({ n: z.n + 1, delta: 1.25 }))}
                      aria-label="Zoom out"
                      className="flex h-8 w-8 items-center justify-center rounded-sm border border-border-strong bg-surface text-ink"
                    >
                      <ZoomOut className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPreset("isometric");
                        setResetTick((t) => t + 1);
                      }}
                      aria-label="Reset camera"
                      className="flex h-8 w-8 items-center justify-center rounded-sm border border-border-strong bg-surface text-ink"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleFullscreen}
                      aria-label="Toggle fullscreen"
                      className="flex h-8 w-8 items-center justify-center rounded-sm border border-border-strong bg-surface text-ink"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Scale reference toggles */}
                <div className="flex flex-wrap items-center gap-1.5 border-t border-border pt-2 text-[11px]">
                  <span className="font-semibold text-ink-muted">Scale Ref:</span>
                  {[
                    { label: "Person (170cm)", active: showHuman, toggle: () => setShowHuman((v) => !v) },
                    { label: "Door (210cm)", active: showDoor, toggle: () => setShowDoor((v) => !v) },
                    { label: "1m Ruler", active: showRuler, toggle: () => setShowRuler((v) => !v) },
                    { label: "Grid", active: showGrid, toggle: () => setShowGrid((v) => !v) },
                  ].map((refBtn) => (
                    <button
                      key={refBtn.label}
                      type="button"
                      onClick={refBtn.toggle}
                      aria-pressed={refBtn.active}
                      className={cn(
                        "rounded-sm border px-2 py-0.5 font-medium",
                        refBtn.active
                          ? "border-charcoal-900 bg-charcoal-900 text-white"
                          : "border-border-strong bg-surface text-ink-secondary"
                      )}
                    >
                      {refBtn.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {/* Right Product Info, Variants, Measurements & Actions Panel (4 cols) */}
          <aside className="flex flex-col gap-4 rounded-sm border border-border bg-surface p-4 pb-20 lg:col-span-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-accent-accessible">
                {item.categoryName}
              </p>
              <h2 className="mt-0.5 font-display text-xl font-bold text-ink">
                {item.title}
              </h2>
              <p className="mt-1 text-xs leading-5 text-ink-secondary">
                {item.subtitle}
              </p>
            </div>

            {/* Verified Dimensions Block */}
            <div className="rounded-sm border border-border bg-canvas p-3 text-xs">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="font-bold uppercase tracking-wide text-ink">
                  Measurements
                </span>
                <div className="inline-flex rounded-sm border border-border-strong bg-surface p-0.5">
                  {(["cm", "mm", "in", "ft"] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setUnit(u)}
                      className={cn(
                        "rounded-sm px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase",
                        unit === u ? "bg-charcoal-900 text-white" : "text-ink-muted"
                      )}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>
              {verifiedDimensionRows.length > 0 ? (
                <ul className="space-y-1">
                  {verifiedDimensionRows.map((row) => (
                    <li key={row.key} className="flex justify-between gap-2">
                      <span className="text-ink-muted">{row.label}</span>
                      <strong className="font-mono text-ink">{row.value}</strong>
                    </li>
                  ))}
                  {verifiedWeight ? (
                    <li className="flex justify-between gap-2 border-t border-border pt-1">
                      <span className="text-ink-muted">Weight</span>
                      <strong className="font-mono text-ink">{verifiedWeight}</strong>
                    </li>
                  ) : null}
                </ul>
              ) : (
                <p className="text-ink-muted">
                  Contact owner for exact measurements.
                </p>
              )}
            </div>

            {/* Finish Swatches */}
            <div>
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Illustrative Finish: <span className="text-ink">{finish.label}</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {finishes.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFinishId(f.id)}
                    className={cn(
                      "flex min-h-9 items-center gap-1.5 rounded-sm border px-2 text-xs font-medium",
                      f.id === finishId
                        ? "border-charcoal-900 bg-canvas text-ink"
                        : "border-border text-ink-secondary hover:border-ink"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: f.hex }}
                    />
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Compound Wall Controls */}
            {isWall ? (
              <div className="space-y-2 rounded-sm border border-border bg-canvas p-3 text-xs">
                <p className="font-bold uppercase tracking-wide text-ink">Wall Bays &amp; Height</p>
                <label className="block">
                  <span className="flex justify-between text-ink-secondary">
                    <span>Preview Bays</span>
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
                  <span className="flex justify-between text-ink-secondary">
                    <span>Preview Height (Illustrative)</span>
                    <strong>{wallHeight.toFixed(1)} m</strong>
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

            {/* Environment Selector */}
            <div>
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Viewing Environment
              </p>
              <div className="flex flex-wrap gap-1">
                {SHOWROOM_ENVIRONMENTS.map((env) => (
                  <button
                    key={env.id}
                    type="button"
                    onClick={() => setEnvironment(env.id)}
                    className={cn(
                      "rounded-sm border px-2 py-1 text-[11px] font-medium",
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

            {/* Download & Share Tools */}
            <div className="grid grid-cols-3 gap-1.5 border-t border-border pt-3">
              <button
                type="button"
                onClick={handleDownloadPng}
                className="flex min-h-9 flex-col items-center justify-center rounded-sm border border-border-strong bg-canvas px-1 py-1 text-[10px] font-semibold text-ink hover:border-ink"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                PNG
              </button>
              <button
                type="button"
                onClick={handleDownloadSummary}
                className="flex min-h-9 flex-col items-center justify-center rounded-sm border border-border-strong bg-canvas px-1 py-1 text-[10px] font-semibold text-ink hover:border-ink"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                Summary
              </button>
              <button
                type="button"
                onClick={() => void handleCopyShareLink()}
                className="flex min-h-9 flex-col items-center justify-center rounded-sm border border-border-strong bg-canvas px-1 py-1 text-[10px] font-semibold text-ink hover:border-ink"
              >
                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                Share Link
              </button>
            </div>

            {/* Verified-Only AR Placement + Primary Contact Actions */}
            <div className="space-y-2 border-t border-border pt-3">
              {arReady && matchedAsset?.usdz_url ? (
                <a
                  href={matchedAsset.usdz_url}
                  rel="ar"
                  onClick={() => trackShowroomEvent("ar_launch", "/showroom", item.title)}
                  className={buttonClasses({
                    variant: "primary",
                    size: "md",
                    className: "min-h-11 w-full font-sans text-xs tracking-normal normal-case",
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
                    className: "min-h-11 w-full font-sans text-xs tracking-normal normal-case",
                  })}
                >
                  <Box className="h-4 w-4" aria-hidden="true" />
                  View in Your Space (AR)
                </a>
              ) : null}

              <button
                type="button"
                onClick={handleSaveShortlist}
                className={buttonClasses({
                  variant: "outline",
                  size: "md",
                  className: "min-h-10 w-full font-sans text-xs tracking-normal normal-case",
                })}
              >
                Save to Visit Shortlist
              </button>

              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses({
                  variant: "dark",
                  size: "md",
                  className: "min-h-10 w-full font-sans text-xs tracking-normal normal-case",
                })}
              >
                <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                Visit Our Shop
              </a>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href={`tel:${phoneE164}`}
                  className={buttonClasses({
                    variant: "outline",
                    size: "sm",
                    className: "min-h-10 w-full font-sans text-xs tracking-normal normal-case",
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
                    className: "min-h-10 w-full font-sans text-xs tracking-normal normal-case",
                  })}
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  WhatsApp
                </a>
              </div>

              {/* Compact Product QR Code */}
              <div className="flex items-center gap-3 rounded-sm border border-border bg-canvas p-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/qr?path=${encodeURIComponent(`/products/${item.productSlug}`)}`}
                  alt={`QR code for ${item.title}`}
                  width={52}
                  height={52}
                  loading="lazy"
                  className="h-13 w-13 shrink-0 rounded-sm border border-border bg-white p-0.5"
                />
                <div className="min-w-0 text-[11px] leading-4 text-ink-muted">
                  <p className="inline-flex items-center gap-1 font-semibold text-ink">
                    <QrCode className="h-3 w-3 text-accent-accessible" aria-hidden="true" />
                    Product QR Code
                  </p>
                  <Link
                    href={`/products/${item.productSlug}`}
                    className="block truncate font-semibold text-accent-accessible hover:underline"
                  >
                    Open Product Page →
                  </Link>
                </div>
              </div>

              <p className="text-center text-[10px] text-ink-muted">
                {phoneDisplay} · {address}
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* Recently Viewed 3D Products */}
      {recentIds.length > 1 ? (
        <div className="rounded-sm border border-border bg-surface p-4">
          <p className="mb-2.5 text-xs font-bold uppercase tracking-wide text-ink-muted">
            Recently Viewed in 3D
          </p>
          <div className="flex flex-wrap gap-2">
            {recentIds.map((rid) => {
              const rItem = SHOWROOM_ITEMS.find((i) => i.id === rid);
              if (!rItem) return null;
              return (
                <button
                  key={rid}
                  type="button"
                  onClick={() => {
                    selectProduct(rid);
                    setMode("realistic");
                  }}
                  className={cn(
                    "min-h-9 rounded-sm border px-3 text-xs font-medium",
                    rid === selectedId
                      ? "border-charcoal-900 bg-charcoal-900 text-white"
                      : "border-border-strong bg-canvas text-ink hover:border-ink"
                  )}
                >
                  {rItem.title}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <p className="text-xs leading-5 text-ink-muted">
        <strong>Honesty Notice:</strong> {item.note} Digital colors and
        procedural previews are illustrative approximations — verified dimensions
        and GLB/GLTF models appear strictly once confirmed and uploaded by
        Trilochan RCC.
      </p>
    </div>
  );
}
