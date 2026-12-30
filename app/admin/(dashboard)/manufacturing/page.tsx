import type { Metadata } from "next";
import { ManufacturingManager } from "@/features/admin/ManufacturingManager";
import { getManufacturingSteps } from "@/services/showroom-service";

export const metadata: Metadata = {
  title: "Admin — Manufacturing",
  robots: { index: false, follow: false },
};

export default async function AdminManufacturingPage() {
  const steps = await getManufacturingSteps({ includeUnpublished: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">
          Manufacturing Showcase
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Add real steps with your own yard photographs. When empty, the homepage
          displays a simple factual overview without invented technical claims.
        </p>
      </div>
      <ManufacturingManager initial={steps} />
    </div>
  );
}
