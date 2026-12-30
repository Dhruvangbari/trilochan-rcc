import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SizeCompareClient } from "@/features/compare/SizeCompareClient";
import { getProducts, getSiteSettings } from "@/services/data-service";
import { getProduct3DAssets } from "@/services/showroom-service";

export const metadata: Metadata = {
  title: "Product Size Comparison",
  description:
    "Compare verified heights, widths, depths, diameters, and weights of Trilochan RCC products side by side in cm, inches, or feet.",
  alternates: { canonical: "/compare" },
};

export default async function ComparePage() {
  const [products, assets, settings] = await Promise.all([
    getProducts(),
    getProduct3DAssets(),
    getSiteSettings(),
  ]);

  return (
    <div className="bg-canvas py-10 sm:py-14">
      <div className="container-site">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Size Comparison" }]} />
        <div className="mb-8 max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-accent-accessible uppercase">
            Verified Dimensions Only
          </p>
          <h1 className="text-display-fluid mt-1 font-display font-bold text-ink">
            Compare Product Sizes
          </h1>
          <p className="mt-2.5 text-sm leading-6 text-ink-secondary sm:text-base">
            Switch between centimetres, inches, and feet. Products without
            owner-verified measurements invite you to confirm sizes directly.
          </p>
        </div>

        <SizeCompareClient
          products={products}
          assets={assets}
          whatsappNumber={settings.whatsapp_number}
        />
      </div>
    </div>
  );
}
