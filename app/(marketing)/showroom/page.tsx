import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { VirtualShowroomClient } from "@/features/showroom/VirtualShowroomClient";
import { getSiteSettings } from "@/services/data-service";
import { getProduct3DAssets } from "@/services/showroom-service";

export const metadata: Metadata = {
  title: "3D Virtual Showroom",
  description:
    "Explore interactive 3D previews and real yard photographs of Trilochan RCC cement pots, planters, garden benches, compound walls, chamber covers, and jali panels in Boisar East.",
  alternates: { canonical: "/showroom" },
};

export default async function ShowroomPage() {
  const [settings, assets] = await Promise.all([
    getSiteSettings(),
    getProduct3DAssets(),
  ]);

  return (
    <div className="bg-canvas py-10 sm:py-14">
      <div className="container-site">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "3D Showroom" }]} />
        <div className="mb-8 max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-accent-accessible uppercase">
            Interactive Digital Showroom
          </p>
          <h1 className="text-display-fluid mt-1 font-display font-bold text-ink">
            Explore Concrete in 3D
          </h1>
          <p className="mt-2.5 text-sm leading-6 text-ink-secondary sm:text-base">
            Rotate our approximate 3D previews, switch finishes, and compare
            side-by-side with real product photographs. Visit our Boisar East
            shop to inspect exact quality, dimensions, and finishes in person.
          </p>
        </div>

        <VirtualShowroomClient
          whatsappNumber={settings.whatsapp_number}
          phoneDisplay={settings.phone_display}
          phoneE164={settings.phone_e164}
          mapsUrl={settings.google_maps_url}
          address={settings.address}
          assets={assets}
        />
      </div>
    </div>
  );
}
