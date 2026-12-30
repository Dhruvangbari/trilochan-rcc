"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Navigation,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";
import { buttonClasses } from "@/components/ui/Button";
import { useLanguage } from "@/hooks/useLanguage";
import { pickLocalized } from "@/lib/utils/format";
import { buildProductEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import type { ProductStory } from "@/types/database";

export function ProductStories({
  stories,
  whatsappNumber,
  mapsUrl,
}: {
  stories: ProductStory[];
  whatsappNumber: string;
  mapsUrl: string;
}) {
  const { locale } = useLanguage();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);

  const active = activeIndex !== null ? stories[activeIndex] ?? null : null;

  const closeViewer = useCallback(() => {
    setActiveIndex(null);
    setProgress(0);
    setPaused(false);
  }, []);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null) return null;
      if (prev + 1 >= stories.length) return null;
      return prev + 1;
    });
    setProgress(0);
  }, [stories.length]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null) return null;
      return Math.max(0, prev - 1);
    });
    setProgress(0);
  }, []);

  // Track story view
  useEffect(() => {
    if (!active) return;
    try {
      void fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event_type: "story_view",
          path: "/",
          label: active.title,
        }),
      });
    } catch {
      // Non-blocking
    }
  }, [active]);

  // Smooth progress timer for active story
  useEffect(() => {
    if (!active || paused) return;
    const durationMs = Math.max(3, active.duration_sec || 6) * 1000;
    const stepMs = 100;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + (stepMs / durationMs) * 100;
        if (next >= 100) {
          goNext();
          return 0;
        }
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [active, paused, goNext]);

  // Keyboard navigation
  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeViewer();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === " ") {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, closeViewer, goNext, goPrev]);

  if (stories.length === 0) return null;

  return (
    <>
      <section className="border-b border-border bg-surface py-6 sm:py-8">
        <div className="container-site">
          <p className="mb-3 text-xs font-semibold tracking-wider text-accent-accessible uppercase">
            Product Stories
          </p>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {stories.map((story, idx) => {
              const title = pickLocalized(locale, story.title, story.title_mr, story.title_hi);
              return (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    setProgress(0);
                    setPaused(false);
                  }}
                  className="group flex w-20 shrink-0 flex-col items-center gap-1.5 text-center sm:w-24"
                >
                  <span className="relative h-16 w-16 rounded-full border-2 border-accent-accessible p-0.5 transition-transform group-hover:scale-105 sm:h-20 sm:w-20">
                    <span className="relative block h-full w-full overflow-hidden rounded-full bg-surface-muted">
                      <SafeImage
                        src={story.thumbnail_url || story.media_url}
                        alt={title}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </span>
                  </span>
                  <span className="line-clamp-2 text-[11px] font-medium leading-tight text-ink">
                    {story.category}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <AnimatePresence>
        {active && activeIndex !== null ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={active.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[160] flex items-center justify-center bg-charcoal-950/95 p-3 sm:p-6"
          >
            <div className="relative flex h-full max-h-[820px] w-full max-w-sm flex-col overflow-hidden rounded-sm bg-charcoal-900 text-white shadow-2xl">
              {/* Progress bars */}
              <div className="z-20 flex gap-1 p-3">
                {stories.map((s, idx) => (
                  <div key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
                    <div
                      className="h-full bg-accent transition-[width] duration-100"
                      style={{
                        width:
                          idx < activeIndex
                            ? "100%"
                            : idx === activeIndex
                              ? `${progress}%`
                              : "0%",
                      }}
                    />
                  </div>
                ))}
              </div>

              {/* Header */}
              <div className="z-20 flex items-center justify-between gap-2 px-3 pb-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold">{active.category}</p>
                  <p className="truncate text-[11px] text-white/75">
                    {pickLocalized(locale, active.title, active.title_mr, active.title_hi)}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    aria-label={paused ? "Resume story" : "Pause story"}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-black/40"
                  >
                    {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                  </button>
                  {active.media_type === "video" ? (
                    <button
                      type="button"
                      onClick={() => setMuted((m) => !m)}
                      aria-label={muted ? "Unmute video" : "Mute video"}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-black/40"
                    >
                      {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setProgress(0)}
                    aria-label="Replay story"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-black/40"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={closeViewer}
                    aria-label="Close stories"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-black/40"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Media stage */}
              <div className="relative flex-1 overflow-hidden bg-black">
                {active.media_type === "video" ? (
                  <video
                    src={active.media_url}
                    autoPlay
                    muted={muted}
                    playsInline
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <SafeImage
                    src={active.media_url}
                    alt={active.title}
                    fill
                    sizes="400px"
                    className="object-cover"
                  />
                )}

                {/* Left / Right tap navigation */}
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous story"
                  className="absolute inset-y-0 left-0 flex w-1/4 items-center justify-start pl-2 text-white/70 hover:text-white"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next story"
                  className="absolute inset-y-0 right-0 flex w-1/4 items-center justify-end pr-2 text-white/70 hover:text-white"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </div>

              {/* Bottom caption & CTAs */}
              <div className="z-20 space-y-2.5 bg-gradient-to-t from-black via-black/95 to-black/70 p-4">
                {active.caption ? (
                  <p className="text-xs leading-5 text-white/90">
                    {pickLocalized(locale, active.caption, active.caption_mr, active.caption_hi)}
                  </p>
                ) : null}
                <div className="grid grid-cols-3 gap-2">
                  {active.product_slug ? (
                    <Link
                      href={`/products/${active.product_slug}`}
                      onClick={closeViewer}
                      className={buttonClasses({
                        variant: "primary",
                        size: "sm",
                        className: "min-h-10 px-2 font-sans text-[11px] tracking-normal normal-case",
                      })}
                    >
                      View Product
                    </Link>
                  ) : (
                    <Link
                      href="/products"
                      onClick={closeViewer}
                      className={buttonClasses({
                        variant: "primary",
                        size: "sm",
                        className: "min-h-10 px-2 font-sans text-[11px] tracking-normal normal-case",
                      })}
                    >
                      Products
                    </Link>
                  )}
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClasses({
                      variant: "outlineLight",
                      size: "sm",
                      className: "min-h-10 px-2 font-sans text-[11px] tracking-normal normal-case",
                    })}
                  >
                    <Navigation className="h-3 w-3" aria-hidden="true" />
                    Visit
                  </a>
                  <a
                    href={buildWhatsAppUrl(
                      buildProductEnquiryMessage({ productName: active.title }),
                      whatsappNumber
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClasses({
                      variant: "outlineLight",
                      size: "sm",
                      className: "min-h-10 px-2 font-sans text-[11px] tracking-normal normal-case",
                    })}
                  >
                    <MessageCircle className="h-3 w-3" aria-hidden="true" />
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
