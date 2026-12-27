import type { Metadata } from "next";
import { GalleryClient } from "@/features/gallery/GalleryClient";
import { getGalleryImages } from "@/services/data-service";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Browse cement, RCC, and precast concrete imagery from Trilochan RCC in Boisar East, Palghar.",
  alternates: { canonical: "/gallery" },
};

export default async function GalleryPage() {
  const images = await getGalleryImages();

  return (
    <div className="container-site pb-20 pt-10 sm:pt-14">
      <div className="mb-8 max-w-3xl">
        <p className="font-mono text-[11px] font-medium tracking-[0.18em] text-accent-accessible uppercase">
          Trilochan RCC · Visual Archive
        </p>
        <h1 className="text-display-fluid mt-3 font-display font-bold tracking-tight text-ink">
          Product &amp; Yard Gallery
        </h1>
        <p className="mt-4 max-w-prose text-sm leading-7 text-ink-secondary sm:text-base">
          Optimized photography from our casting yard and product range. Tap any
          photograph for a full-screen preview.
        </p>
      </div>
      <GalleryClient images={images} />
    </div>
  );
}
