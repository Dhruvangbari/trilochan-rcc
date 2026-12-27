import type { Metadata } from "next";
import { AdminGalleryManager } from "@/features/gallery/AdminGalleryManager";
import { getGalleryImages } from "@/services/data-service";

export const metadata: Metadata = {
  title: "Manage Gallery",
  robots: { index: false, follow: false },
};

export default async function AdminGalleryPage() {
  const images = await getGalleryImages({ includeUnpublished: true });
  return <AdminGalleryManager initialImages={images} />;
}
