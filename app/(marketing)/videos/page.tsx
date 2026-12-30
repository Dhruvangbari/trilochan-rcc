import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { VideoGalleryClient } from "@/features/videos/VideoGalleryClient";
import { getProductVideos } from "@/services/showroom-service";

export const metadata: Metadata = {
  title: "Product Video Gallery",
  description:
    "Watch real product demonstrations, showroom clips, and manufacturing videos from Trilochan RCC in Boisar East, Palghar.",
  alternates: { canonical: "/videos" },
};

export default async function VideosPage() {
  const videos = await getProductVideos();

  return (
    <div className="bg-canvas py-10 sm:py-14">
      <div className="container-site">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Videos" }]} />
        <div className="mb-8 max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-accent-accessible uppercase">
            Real Footage
          </p>
          <h1 className="text-display-fluid mt-1 font-display font-bold text-ink">
            Product Video Gallery
          </h1>
          <p className="mt-2.5 text-sm leading-6 text-ink-secondary sm:text-base">
            Videos load only when you tap play to save mobile data.
          </p>
        </div>

        <VideoGalleryClient videos={videos} />
      </div>
    </div>
  );
}
