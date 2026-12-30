import type { Metadata } from "next";
import { VideosManager } from "@/features/admin/VideosManager";
import { getProductVideos } from "@/services/showroom-service";

export const metadata: Metadata = {
  title: "Admin — Videos",
  robots: { index: false, follow: false },
};

export default async function AdminVideosPage() {
  const videos = await getProductVideos({ includeUnpublished: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Video Gallery</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Upload authorized MP4/WebM videos (or paste hosted URLs) for{" "}
          <code>/videos</code>. Videos are lazy-loaded to protect mobile data.
        </p>
      </div>
      <VideosManager initial={videos} />
    </div>
  );
}
