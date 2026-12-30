import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { getSiteSettings } from "@/services/data-service";
import { EnquiryTrackerClient } from "@/features/tracking/EnquiryTrackerClient";

export const metadata: Metadata = {
  title: "Track Enquiry Status",
  description:
    "Check the latest status of your Trilochan RCC enquiry or quotation request using your reference number.",
  alternates: { canonical: "/track" },
};

export default async function TrackPage() {
  const settings = await getSiteSettings();

  return (
    <div className="bg-canvas py-10 sm:py-14">
      <div className="container-site max-w-4xl">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Track Enquiry" }]} />
        <p className="text-xs font-semibold tracking-wider text-accent-accessible uppercase">
          Order & Enquiry Tracking
        </p>
        <h1 className="text-display-fluid mt-1 font-display font-bold text-ink">
          Track Your Enquiry
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-6 text-ink-secondary sm:text-base">
          Enter the reference code you received after submitting a quotation
          request, wall estimate, or enquiry (for example{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-ink">
            TRCC-2026-AB12
          </code>
          ).
        </p>

        <div className="mt-8">
          <EnquiryTrackerClient whatsappNumber={settings.whatsapp_number} />
        </div>
      </div>
    </div>
  );
}
