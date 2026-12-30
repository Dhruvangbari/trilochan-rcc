import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { VirtualTourClient } from "@/features/virtual-tour/VirtualTourClient";
import { getGalleryImages, getSiteSettings } from "@/services/data-service";
import { getTourLocations } from "@/services/showroom-service";

export const metadata: Metadata = {
  title: "360° Virtual Shop Tour",
  description:
    "Explore Trilochan RCC in Boisar East through real 360° panoramic shop photos or yard photography.",
  alternates: { canonical: "/virtual-tour" },
};

export default async function VirtualTourPage() {
  const [locations, gallery, settings] = await Promise.all([
    getTourLocations(),
    getGalleryImages(),
    getSiteSettings(),
  ]);

  return (
    <div className="bg-canvas py-10 sm:py-14">
      <div className="container-site">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "360° Virtual Tour" }]} />
        <div className="mb-8 max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-accent-accessible uppercase">
            Authentic Shop View
          </p>
          <h1 className="text-display-fluid mt-1 font-display font-bold text-ink">
            360° Virtual Shop Tour
          </h1>
          <p className="mt-2.5 text-sm leading-6 text-ink-secondary sm:text-base">
            Take a look around our casting yard and display area in Boisar East
            before visiting in person.
          </p>
        </div>
        <VirtualTourClient
          locations={locations}
          galleryFallback={gallery}
          whatsappNumber={settings.whatsapp_number}
          phoneE164={settings.phone_e164}
          mapsUrl={settings.google_maps_url}
        />
      </div>
    </div>
  );
}
