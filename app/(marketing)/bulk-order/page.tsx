import type { Metadata } from "next";
import { Building2, Phone, Users } from "lucide-react";
import { BulkOrderForm } from "@/features/enquiries/BulkOrderForm";
import { getSiteSettings } from "@/services/data-service";

export const metadata: Metadata = {
  title: "Bulk Order Enquiry",
  description:
    "Request bulk quotations for cement pots, garden benches, RCC compound walls, chamber covers, and jali panels in Boisar East and Palghar.",
  alternates: { canonical: "/bulk-order" },
};

export default async function BulkOrderPage() {
  const settings = await getSiteSettings();

  return (
    <div className="container-site pb-20 pt-10 sm:pt-14">
      <div className="mb-8 max-w-3xl">
        <p className="text-xs font-semibold tracking-wider text-accent-accessible uppercase">
          Trade &amp; Project Enquiries
        </p>
        <h1 className="text-display-fluid mt-1 font-display font-bold text-ink">
          Bulk Order Enquiry
        </h1>
        <p className="mt-3 text-sm leading-6 text-ink-secondary sm:text-base">
          Dedicated quotation form for builders, contractors, housing societies,
          industrial customers, and landscapers.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-sm border border-border bg-surface p-5">
            <Building2 className="h-5 w-5 text-accent-accessible" aria-hidden="true" />
            <h2 className="mt-3 font-display text-base font-bold text-ink">
              Who can use this form?
            </h2>
            <ul className="mt-2 space-y-1.5 text-sm text-ink-secondary">
              <li>• Builders &amp; Developers</li>
              <li>• Civil Contractors</li>
              <li>• Housing Societies</li>
              <li>• Industrial &amp; Factory Units</li>
              <li>• Landscapers &amp; Nurseries</li>
            </ul>
          </div>

          <div className="rounded-sm border border-border bg-surface p-5">
            <Users className="h-5 w-5 text-accent-accessible" aria-hidden="true" />
            <h2 className="mt-3 font-display text-base font-bold text-ink">
              Direct Contact
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              {settings.contact_person}
            </p>
            <a
              href={`tel:${settings.phone_e164}`}
              className="mt-2 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-accent-accessible hover:underline"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {settings.phone_display}
            </a>
            <p className="mt-2 text-xs leading-5 text-ink-muted">
              {settings.address}
            </p>
          </div>
        </div>

        <div className="rounded-sm border border-border bg-surface p-5 sm:p-8 lg:col-span-8">
          <BulkOrderForm whatsappNumber={settings.whatsapp_number} />
        </div>
      </div>
    </div>
  );
}
