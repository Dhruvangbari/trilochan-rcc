import type { Metadata } from "next";
import Link from "next/link";
import { WallEstimator } from "@/features/estimator/WallEstimator";
import { getEstimatorSettings, getProducts, getSiteSettings } from "@/services/data-service";
import { buttonClasses } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "RCC Compound Wall Estimator",
  description:
    "Rough requirement estimator for RCC compound walls in Boisar East, Palghar. Enter boundary length, gate width, and panel width to send measurements directly on WhatsApp.",
  alternates: { canonical: "/estimator" },
};

export default async function EstimatorPage() {
  const [settings, estimatorSettings, allProducts] = await Promise.all([
    getSiteSettings(),
    getEstimatorSettings(),
    getProducts(),
  ]);

  const wallProductOptions = allProducts
    .filter((p) => p.category?.slug?.includes("compound-wall"))
    .map((p) => p.name);

  return (
    <div className="container-site pb-20 pt-10 sm:pt-14">
      <div className="mb-8 max-w-3xl">
        <p className="text-xs font-semibold tracking-wider text-accent-accessible uppercase">
          Planning Tool
        </p>
        <h1 className="text-display-fluid mt-1 font-display font-bold text-ink">
          RCC Compound Wall Requirement Estimator
        </h1>
        <p className="mt-3 text-sm leading-6 text-ink-secondary sm:text-base">
          Use this simple calculator to estimate your rough wall length,
          section count, and pillar count, then send your measurements directly
          to Trilochan RCC on WhatsApp or save them as an enquiry.
        </p>
      </div>

      <WallEstimator
        settings={estimatorSettings}
        whatsappNumber={settings.whatsapp_number}
        panelOptions={wallProductOptions}
      />

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/products?category=rcc-compound-walls"
          className={buttonClasses({
            variant: "outline",
            className: "min-h-11 font-sans text-sm tracking-normal normal-case",
          })}
        >
          View Compound Wall Photos
        </Link>
        <Link
          href="/bulk-order"
          className={buttonClasses({
            variant: "dark",
            className: "min-h-11 font-sans text-sm tracking-normal normal-case",
          })}
        >
          Submit a Bulk Order Enquiry
        </Link>
      </div>
    </div>
  );
}
