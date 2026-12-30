"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Film, Play } from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";
import { EmptyState } from "@/components/ui/EmptyState";
import { buttonClasses } from "@/components/ui/Button";
import { useLanguage } from "@/hooks/useLanguage";
import { pickLocalized } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import type { ProductVideo } from "@/types/database";

export function VideoGalleryClient({ videos }: { videos: ProductVideo[] }) {
  const { locale } = useLanguage();
  const [category, setCategory] = useState("all");
  const [playingId, setPlayingId] = useState<string | null>(null);

  const categories = useMemo(
    () => ["all", ...Array.from(new Set(videos.map((v) => v.category)))],
    [videos]
  );

  const filtered = useMemo(
    () => (category === "all" ? videos : videos.filter((v) => v.category === category)),
    [videos, category]
  );

  if (videos.length === 0) {
    return (
      <EmptyState
        title="Product videos coming soon"
        description="We only publish real Trilochan RCC demonstration, showroom, and manufacturing videos uploaded by the owner. Browse our real photo gallery or 3D showroom meanwhile."
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/showroom"
              className={buttonClasses({ variant: "primary", size: "md" })}
            >
              Open 3D Showroom
            </Link>
            <Link
              href="/gallery"
              className={buttonClasses({ variant: "outline", size: "md" })}
            >
              View Photo Gallery
            </Link>
          </div>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={cn(
              "min-h-10 rounded-sm border px-3.5 text-xs font-semibold sm:text-sm",
              category === cat
                ? "border-charcoal-900 bg-charcoal-900 text-white"
                : "border-border-strong bg-surface text-ink-secondary hover:border-ink"
            )}
          >
            {cat === "all" ? "All Videos" : cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((video) => {
          const title = pickLocalized(locale, video.title, video.title_mr, video.title_hi);
          const isPlaying = playingId === video.id;
          return (
            <article
              key={video.id}
              className="overflow-hidden rounded-sm border border-border bg-surface"
            >
              <div
                className={cn(
                  "relative bg-charcoal-950",
                  video.orientation === "vertical" ? "aspect-[9/14]" : "aspect-video"
                )}
              >
                {isPlaying ? (
                  <video
                    src={video.video_url}
                    controls
                    autoPlay
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-contain"
                  >
                    {video.caption_url ? (
                      <track kind="captions" src={video.caption_url} label="Captions" />
                    ) : null}
                  </video>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setPlayingId(video.id);
                      try {
                        void fetch("/api/analytics", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            event_type: "video_play",
                            path: "/videos",
                            label: video.title,
                          }),
                        });
                      } catch {
                        // Ignore
                      }
                    }}
                    aria-label={`Play video: ${title}`}
                    className="group relative flex h-full w-full items-center justify-center"
                  >
                    {video.thumbnail_url ? (
                      <SafeImage
                        src={video.thumbnail_url}
                        alt={title}
                        fill
                        loading="lazy"
                        sizes="(max-width: 1023px) 100vw, 33vw"
                        className="object-cover opacity-85 transition-opacity group-hover:opacity-100"
                      />
                    ) : (
                      <Film className="h-10 w-10 text-white/40" aria-hidden="true" />
                    )}
                    <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full bg-accent-accessible text-white shadow-lg transition-transform group-hover:scale-110">
                      <Play className="ml-0.5 h-6 w-6" aria-hidden="true" />
                    </span>
                  </button>
                )}
              </div>
              <div className="p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-accent-accessible">
                  {video.category}
                </p>
                <h2 className="mt-1 font-display text-base font-bold text-ink">{title}</h2>
                {video.description ? (
                  <p className="mt-1.5 text-xs leading-5 text-ink-secondary">
                    {video.description}
                  </p>
                ) : null}
                {video.product_slug ? (
                  <Link
                    href={`/products/${video.product_slug}`}
                    className="mt-3 inline-block text-xs font-semibold text-accent-accessible hover:underline"
                  >
                    View Related Product →
                  </Link>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
