import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { GardenStudioClient } from "@/features/garden-studio/GardenStudioClient";
import { getProducts, getSiteSettings } from "@/services/data-service";

export const metadata: Metadata = {
  title: "Garden Design Studio",
  description:
    "Arrange Trilochan RCC cement pots, planters, and garden benches on an illustrative canvas or your own space photograph (processed locally in your browser).",
  alternates: { canonical: "/garden-studio" },
};

export default async function GardenStudioPage() {
  const [products, settings] = await Promise.all([
    getProducts(),
    getSiteSettings(),
  ]);

  return (
    <div className="bg-canvas py-10 sm:py-14">
      <div className="container-site">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Garden Design Studio" }]} />
        <div className="mb-8 max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-accent-accessible uppercase">
            Illustrative 2D Planner
          </p>
          <h1 className="text-display-fluid mt-1 font-display font-bold text-ink">
            Garden Design Studio
          </h1>
          <p className="mt-2.5 text-sm leading-6 text-ink-secondary sm:text-base">
            Pick an outdoor scene or upload a photo of your own space, drag
            real Trilochan RCC planters and benches into place, and save or
            share your product shortlist.
          </p>
        </div>

        <GardenStudioClient
          products={products}
          whatsappNumber={settings.whatsapp_number}
        />
      </div>
    </div>
  );
}
