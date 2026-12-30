"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  Camera,
  Compass,
  Maximize2,
  MessageCircle,
  Navigation,
  Phone,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";
import { buttonClasses } from "@/components/ui/Button";
import { AnalyticsPing } from "@/components/ui/AnalyticsPing";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { pickLocalized } from "@/lib/utils/format";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/lib/utils/cn";
import type { GalleryImage, TourHotspot, TourLocation } from "@/types/database";

const PanoramaCanvas = dynamic(
  () => import("./PanoramaCanvas").then((m) => m.PanoramaCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-charcoal-900 text-sm text-white/80">
        Loading interactive panorama…
      </div>
    ),
  }
);

export function VirtualTourClient({
  locations,
  galleryFallback,
  whatsappNumber,
  phoneE164,
  mapsUrl,
}: {
  locations: TourLocation[];
  galleryFallback: GalleryImage[];
  whatsappNumber: string;
  phoneE164: string;
  mapsUrl: string;
}) {
  const { locale } = useLanguage();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [selectedId, setSelectedId] = useState(locations[0]?.id ?? "");
  const [fov, setFov] = useState(72);
  const [resetTick, setResetTick] = useState(0);
  const [gyroEnabled, setGyroEnabled] = useState(false);
  const [gyroMessage, setGyroMessage] = useState<string | null>(null);
  const [activeHotspot, setActiveHotspot] = useState<TourHotspot | null>(null);

  const waHref = buildWhatsAppUrl(buildGeneralEnquiryMessage(), whatsappNumber);

  // Honest fallback when no real 360° panoramic photographs have been uploaded yet
  if (locations.length === 0) {
    return (
      <div className="space-y-8">
        <AnalyticsPing eventType="virtual_tour_view" path="/virtual-tour" label="gallery-fallback" />

        <div className="rounded-sm border border-accent/35 bg-accent-soft/60 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <Camera className="mt-0.5 h-5 w-5 shrink-0 text-accent-accessible" aria-hidden="true" />
            <div>
              <h2 className="font-display text-lg font-bold text-ink">
                360° Panoramic Tour Photos Coming Soon
              </h2>
              <p className="mt-1.5 text-sm leading-6 text-ink-secondary">
                We only publish authentic 360° equirectangular photographs captured
                inside our actual Boisar East shop and casting yard — never fake or
                generated scenes. While panoramic photos are being added by the
                owner, browse our real yard photographs below or visit us in person.
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClasses({
                    variant: "dark",
                    size: "md",
                    className: "min-h-11 font-sans text-sm tracking-normal normal-case",
                  })}
                >
                  <Navigation className="h-4 w-4" aria-hidden="true" />
                  Get Directions to Shop
                </a>
                <Link
                  href="/showroom"
                  className={buttonClasses({
                    variant: "outline",
                    size: "md",
                    className: "min-h-11 font-sans text-sm tracking-normal normal-case",
                  })}
                >
                  Explore 3D Showroom
                </Link>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClasses({
                    variant: "primary",
                    size: "md",
                    className: "min-h-11 font-sans text-sm tracking-normal normal-case",
                  })}
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  WhatsApp Owner
                </a>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-display text-xl font-bold text-ink">
            Real Shop &amp; Yard Photographs
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {galleryFallback.map((item) => (
              <figure
                key={item.id}
                className="overflow-hidden rounded-sm border border-border bg-surface"
              >
                <div className="relative aspect-[4/3] bg-surface-muted">
                  <SafeImage
                    src={item.url}
                    alt={item.alt_text || item.title}
                    fill
                    loading="lazy"
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="p-3.5">
                  <p className="font-display text-sm font-bold text-ink">
                    {pickLocalized(locale, item.title, item.title_mr, item.title_hi)}
                  </p>
                  {item.caption ? (
                    <p className="mt-1 text-xs leading-5 text-ink-muted">
                      {pickLocalized(locale, item.caption, item.caption_mr, item.caption_hi)}
                    </p>
                  ) : null}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const current = locations.find((l) => l.id === selectedId) ?? locations[0];

  const handleToggleGyro = async () => {
    setGyroMessage(null);
    if (gyroEnabled) {
      setGyroEnabled(false);
      return;
    }
    const devOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<"granted" | "denied">;
    };
    if (!window.DeviceOrientationEvent) {
      setGyroMessage("Gyroscope sensor is not available on this device.");
      return;
    }
    try {
      if (typeof devOrient?.requestPermission === "function") {
        const res = await devOrient.requestPermission();
        if (res !== "granted") {
          setGyroMessage("Motion sensor permission was declined.");
          return;
        }
      }
      setGyroEnabled(true);
    } catch {
      setGyroMessage("Could not enable gyroscope viewing on this browser.");
    }
  };

  const handleFullscreen = () => {
    if (!stageRef.current) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (stageRef.current.requestFullscreen) {
      void stageRef.current.requestFullscreen();
    }
  };

  const handleSelectHotspot = (hs: TourHotspot) => {
    if (hs.target_location_id && locations.some((l) => l.id === hs.target_location_id)) {
      setSelectedId(hs.target_location_id);
      setActiveHotspot(null);
      setResetTick((t) => t + 1);
      return;
    }
    setActiveHotspot(hs);
  };

  return (
    <div className="space-y-6">
      <AnalyticsPing eventType="virtual_tour_view" path="/virtual-tour" label={current.name} />

      {/* Location selector tabs */}
      {locations.length > 1 ? (
        <div className="flex flex-wrap gap-2">
          {locations.map((loc) => (
            <button
              key={loc.id}
              type="button"
              onClick={() => {
                setSelectedId(loc.id);
                setActiveHotspot(null);
                setResetTick((t) => t + 1);
              }}
              className={cn(
                "min-h-10 rounded-sm border px-3.5 text-xs font-semibold sm:text-sm",
                loc.id === current.id
                  ? "border-charcoal-900 bg-charcoal-900 text-white"
                  : "border-border-strong bg-surface text-ink-secondary hover:border-ink"
              )}
            >
              {pickLocalized(locale, loc.name, loc.name_mr, loc.name_hi)}
            </button>
          ))}
        </div>
      ) : null}

      <div
        ref={stageRef}
        className="relative overflow-hidden rounded-sm border border-border-strong bg-charcoal-950"
      >
        <div className="relative h-[380px] w-full sm:h-[480px] lg:h-[540px]">
          <PanoramaCanvas
            panoramaUrl={current.panorama_url}
            hotspots={current.hotspots ?? []}
            resetTick={resetTick}
            fov={fov}
            gyroEnabled={gyroEnabled}
            onSelectHotspot={handleSelectHotspot}
            fallback={
              <div className="relative h-full w-full bg-surface-muted">
                <SafeImage
                  src={current.panorama_url}
                  alt={current.name}
                  fill
                  sizes="100vw"
                  className="object-cover"
                />
                <p className="absolute bottom-3 left-3 right-3 rounded-sm bg-charcoal-900/90 px-3 py-2 text-center text-xs text-white">
                  Interactive 360° mode requires WebGL — showing full photograph.
                </p>
              </div>
            }
          />

          {/* Hotspot Info Popup */}
          {activeHotspot ? (
            <div className="absolute bottom-4 left-4 right-4 z-20 max-w-sm rounded-sm border border-border bg-surface p-4 shadow-xl sm:right-auto">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-base font-bold text-ink">
                  {activeHotspot.label}
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveHotspot(null)}
                  aria-label="Close hotspot info"
                  className="flex h-8 w-8 items-center justify-center border border-border"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {activeHotspot.note ? (
                <p className="mt-1.5 text-xs leading-5 text-ink-secondary">
                  {activeHotspot.note}
                </p>
              ) : null}
              {activeHotspot.product_slug ? (
                <Link
                  href={`/products/${activeHotspot.product_slug}`}
                  className="mt-3 inline-flex text-xs font-semibold text-accent-accessible hover:underline"
                >
                  View Product Details →
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Viewer Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-charcoal-800 bg-surface-inverse px-3.5 py-2.5 text-white">
          <div className="text-xs">
            <strong className="font-semibold">
              {pickLocalized(locale, current.name, current.name_mr, current.name_hi)}
            </strong>
            <span className="ml-2 text-white/70">Drag to look around · 360° view</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={handleToggleGyro}
              className={cn(
                "inline-flex min-h-9 items-center gap-1 rounded-sm border px-2.5 text-xs font-medium",
                gyroEnabled
                  ? "border-accent bg-accent-accessible text-white"
                  : "border-charcoal-700 bg-charcoal-900 text-white hover:border-white"
              )}
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{gyroEnabled ? "Gyro On" : "Gyroscope"}</span>
            </button>
            <button
              type="button"
              onClick={() => setFov((f) => Math.max(42, f - 10))}
              aria-label="Zoom in"
              className="flex h-9 w-9 items-center justify-center rounded-sm border border-charcoal-700 bg-charcoal-900 text-white hover:border-white"
            >
              <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setFov((f) => Math.min(95, f + 10))}
              aria-label="Zoom out"
              className="flex h-9 w-9 items-center justify-center rounded-sm border border-charcoal-700 bg-charcoal-900 text-white hover:border-white"
            >
              <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                setFov(72);
                setResetTick((t) => t + 1);
              }}
              aria-label="Reset view"
              className="flex h-9 w-9 items-center justify-center rounded-sm border border-charcoal-700 bg-charcoal-900 text-white hover:border-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleFullscreen}
              aria-label="Fullscreen"
              className="flex h-9 w-9 items-center justify-center rounded-sm border border-charcoal-700 bg-charcoal-900 text-white hover:border-white"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {gyroMessage ? (
        <p className="text-xs text-ink-muted">{gyroMessage}</p>
      ) : null}

      {current.description ? (
        <p className="max-w-3xl text-sm leading-6 text-ink-secondary">
          {current.description}
        </p>
      ) : null}

      {/* Direct shop CTAs */}
      <div className="flex flex-wrap gap-3 border-t border-border pt-5">
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses({
            variant: "dark",
            size: "md",
            className: "min-h-11 font-sans text-sm tracking-normal normal-case",
          })}
        >
          <Navigation className="h-4 w-4" aria-hidden="true" />
          Visit Our Shop
        </a>
        <a
          href={`tel:${phoneE164}`}
          className={buttonClasses({
            variant: "outline",
            size: "md",
            className: "min-h-11 font-sans text-sm tracking-normal normal-case",
          })}
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          Call Owner
        </a>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses({
            variant: "primary",
            size: "md",
            className: "min-h-11 font-sans text-sm tracking-normal normal-case",
          })}
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          WhatsApp Enquiry
        </a>
      </div>
    </div>
  );
}
