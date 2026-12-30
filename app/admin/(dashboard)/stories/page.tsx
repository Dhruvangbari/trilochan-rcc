import type { Metadata } from "next";
import { StoriesManager } from "@/features/admin/StoriesManager";
import { getProductStories } from "@/services/showroom-service";

export const metadata: Metadata = {
  title: "Admin — Stories",
  robots: { index: false, follow: false },
};

export default async function AdminStoriesPage() {
  const stories = await getProductStories({ includeUnpublished: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Product Stories</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Manage circular story thumbnails shown at the top of the homepage.
        </p>
      </div>
      <StoriesManager initial={stories} />
    </div>
  );
}
