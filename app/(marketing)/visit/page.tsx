import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SafeImage } from "@/components/ui/SafeImage";
import { VisitPlannerClient } from "@/features/visit/VisitPlannerClient";
import { getSiteSettings } from "@/services/data-service";
import { getShopOpenStatus } from "@/services/showroom-service";

export const metadata: Metadata = {
  title: "Plan Your Visit",
  description:
    "Visit Trilochan RCC in Boisar East, Chilhar Road, Palghar. View directions, shop location QR code, contact S.K. Gharat, or send a visit enquiry.",
  alternates: { canonical: "/visit" },
};

export default async function VisitPage() {
  const settings = await getSiteSettings();
  const openStatus = getShopOpenStatus(settings.shop_hours_json);

  return (
    <div className="bg-canvas py-10 sm:py-14">
      <div className="container-site space-y-8">
        <div>
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Plan Your Visit" }]} />
          <p className="text-xs font-semibold tracking-wider text-accent-accessible uppercase">
            Visit In Person
          </p>
          <h1 className="text-display-fluid mt-1 font-display font-bold text-ink">
            Plan Your Visit to Trilochan RCC
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-6 text-ink-secondary sm:text-base">
            Come see our cement pots, planters, garden benches, chamber covers,
            and jali panels directly at our Boisar East shop.
          </p>
        </div>

        {/* Actual yard photo strip */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            {
              url: "/images/products/trilochan-rcc-casting-yard-planters-display.webp",
              alt: "Trilochan RCC casting yard planters display",
            },
            {
              url: "/images/products/pedestal-planters-and-pots-stacked-yard.webp",
              alt: "Stacked pedestal planters and cement pots",
            },
            {
              url: "/images/products/rcc-garden-benches-slatted-red-pair.webp",
              alt: "Pair of red RCC garden benches",
            },
          ].map((photo) => (
            <div
              key={photo.url}
              className="relative aspect-[4/3] overflow-hidden rounded-sm border border-border bg-surface-muted"
            >
              <SafeImage
                src={photo.url}
                alt={photo.alt}
                fill
                sizes="(max-width: 639px) 100vw, 33vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>

        <VisitPlannerClient
          phoneDisplay={settings.phone_display}
          phoneE164={settings.phone_e164}
          whatsappNumber={settings.whatsapp_number}
          address={settings.address}
          mapsUrl={settings.google_maps_url}
          workingHours={settings.working_hours}
          openStatus={openStatus}
        />
      </div>
    </div>
  );
}
