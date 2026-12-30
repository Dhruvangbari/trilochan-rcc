import type { Metadata } from "next";
import { VirtualTourManager } from "@/features/admin/VirtualTourManager";
import { getTourLocations } from "@/services/showroom-service";

export const metadata: Metadata = {
  title: "Admin — Virtual Tour",
  robots: { index: false, follow: false },
};

export default async function AdminVirtualTourPage() {
  const locations = await getTourLocations({ includeUnpublished: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">
          360° Virtual Shop Tour
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Upload authentic 2:1 equirectangular panoramic photographs of your
          Boisar East shop. While empty, <code>/virtual-tour</code> honestly
          shows your real yard photo gallery.
        </p>
      </div>
      <VirtualTourManager initial={locations} />
    </div>
  );
}
