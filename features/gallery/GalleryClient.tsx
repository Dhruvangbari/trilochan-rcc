"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";
import { EmptyState } from "@/components/ui/EmptyState";
import { useLanguage } from "@/hooks/useLanguage";
import { pickLocalized } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import type { GalleryImage } from "@/types/database";

export function GalleryClient({ images }: { images: GalleryImage[] }) {
  const { locale, t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(images.map((img) => img.category))).sort(),
    [images]
  );

  const visible = useMemo(
    () =>
      selectedCategory === "all"
        ? images
        : images.filter((img) => img.category === selectedCategory),
    [images, selectedCategory]
  );

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % visible.length
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + visible.length) % visible.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, visible.length]);

  const activePhoto =
    lightboxIndex !== null ? (visible[lightboxIndex] ?? null) : null;

  return (
    <div>
      {/* Category filters — horizontal swipeable strip on small phones, wraps on sm+ */}
      <div className="mb-8 flex flex-nowrap gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible sm:pb-0">
        <button
          type="button"
          onClick={() => {
            setSelectedCategory("all");
            setLightboxIndex(null);
          }}
          aria-pressed={selectedCategory === "all"}
          className={cn(
            "min-h-11 shrink-0 whitespace-nowrap border px-4 py-2 font-mono text-[10px] font-medium tracking-[0.12em] uppercase transition-colors",
            selectedCategory === "all"
              ? "border-charcoal-900 bg-charcoal-900 text-concrete-50"
              : "border-border-strong bg-surface text-ink-secondary hover:border-ink"
          )}
        >
          {t.common.all}
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setSelectedCategory(cat);
              setLightboxIndex(null);
            }}
            aria-pressed={selectedCategory === cat}
            className={cn(
              "min-h-11 shrink-0 whitespace-nowrap border px-4 py-2 font-mono text-[10px] font-medium tracking-[0.12em] uppercase transition-colors",
              selectedCategory === cat
                ? "border-charcoal-900 bg-charcoal-900 text-concrete-50"
                : "border-border-strong bg-surface text-ink-secondary hover:border-ink"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title={t.gallery.emptyTitle}
          description={t.gallery.emptyBody}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 min-[420px]:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {visible.map((img, index) => {
            const title = pickLocalized(
              locale,
              img.title,
              img.title_mr,
              img.title_hi
            );
            const caption = pickLocalized(
              locale,
              img.caption,
              img.caption_mr,
              img.caption_hi
            );
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => setLightboxIndex(index)}
                className="group flex flex-col overflow-hidden border border-border bg-surface text-left transition-colors hover:border-ink"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-muted">
                  <SafeImage
                    src={img.url}
                    alt={img.alt_text || title}
                    fill
                    loading="lazy"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center bg-charcoal-900/80 text-concrete-50 opacity-0 transition-opacity group-hover:opacity-100">
                    <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.14em] text-accent-accessible uppercase">
                      {img.category}
                      {img.is_placeholder ? ` · ${t.common.placeholderNotice}` : ""}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-semibold text-ink">
                      {title}
                    </h3>
                    {caption ? (
                      <p className="mt-1 text-xs leading-5 text-ink-muted">
                        {caption}
                      </p>
                    ) : null}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Full-screen lightbox */}
      <AnimatePresence>
        {activePhoto && lightboxIndex !== null ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex flex-col justify-between bg-charcoal-950/95 p-5 text-concrete-50 sm:p-8"
          >
            <div className="flex items-center justify-between gap-4">
              <p className="font-mono text-xs tracking-[0.14em] text-ink-inverse-muted uppercase">
                {lightboxIndex + 1} / {visible.length} · {activePhoto.category}
              </p>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label={t.common.close}
                className="flex h-10 w-10 items-center justify-center border border-charcoal-700 hover:border-concrete-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative mx-auto my-6 h-[65vh] w-full max-w-5xl">
              <SafeImage
                src={activePhoto.url}
                alt={activePhoto.alt_text || activePhoto.title}
                fill
                sizes="95vw"
                className="object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-charcoal-700 pt-4">
              <div>
                <h3 className="font-display text-lg font-semibold">
                  {pickLocalized(
                    locale,
                    activePhoto.title,
                    activePhoto.title_mr,
                    activePhoto.title_hi
                  )}
                </h3>
                <p className="text-xs text-ink-inverse-muted">
                  {pickLocalized(
                    locale,
                    activePhoto.caption,
                    activePhoto.caption_mr,
                    activePhoto.caption_hi
                  )}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + visible.length) % visible.length
                    )
                  }
                  aria-label={t.common.previous}
                  className="flex h-10 w-10 items-center justify-center border border-charcoal-700 hover:border-concrete-50"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % visible.length)
                  }
                  aria-label={t.common.next}
                  className="flex h-10 w-10 items-center justify-center border border-charcoal-700 hover:border-concrete-50"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
