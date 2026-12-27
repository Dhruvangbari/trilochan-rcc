import type { Metadata } from "next";
import Link from "next/link";
import { getSiteSettings } from "@/services/data-service";

export const metadata: Metadata = {
  title: "Quotation & Enquiry Terms",
  description:
    "How product enquiries, estimates, and quotations work at Trilochan RCC.",
  alternates: { canonical: "/quotation-terms" },
};

export default async function QuotationTermsPage() {
  const settings = await getSiteSettings();

  return (
    <div className="container-site max-w-4xl pb-20 pt-10 sm:pt-14">
      <div className="mb-6 rounded-sm border border-amber-300 bg-status-order-bg px-4 py-3 text-xs leading-5 text-status-order-ink">
        <strong>Owner Verification Required:</strong> Please confirm payment
        schedules, transport charges, taxes (if applicable), and lead times
        directly inside each written quotation.
      </div>

      <h1 className="text-display-fluid font-display font-bold text-ink">
        Quotation &amp; Enquiry Terms
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        {settings.business_name} · Contact: {settings.contact_person} (
        {settings.phone_display})
      </p>

      <div className="mt-8 space-y-6 rounded-sm border border-border bg-surface p-6 text-sm leading-7 text-ink-secondary sm:p-8">
        <section>
          <h2 className="font-display text-lg font-bold text-ink">
            1. Submitting an enquiry is not an order
          </h2>
          <p className="mt-2">
            Sending a Quotation Basket on WhatsApp or submitting our Contact or
            Bulk Order form asks us for pricing and availability. An order is
            confirmed only after direct discussion and agreement with{" "}
            {settings.business_name}.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-ink">
            2. Pricing, sizes &amp; availability
          </h2>
          <p className="mt-2">
            Items marked &ldquo;Request a Quote&rdquo; do not display fixed
            online pricing. Final prices, sizes, colours, and timelines depend
            on quantity, customization requests, and current yard stock.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-ink">
            3. Transport, unloading &amp; installation
          </h2>
          <p className="mt-2">
            Delivery, unloading, foundation work, or installation services are
            not assumed to be included unless explicitly confirmed by{" "}
            {settings.business_name} in your written quotation.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-ink">
            4. Printable catalogue &amp; estimator
          </h2>
          <p className="mt-2">
            Downloaded catalogues and wall estimator summaries are provided for
            convenient reference and discussion only.
          </p>
        </section>
      </div>

      <p className="mt-6 text-xs text-ink-muted">
        Questions? Call{" "}
        <a
          href={`tel:${settings.phone_e164}`}
          className="font-semibold text-accent-accessible hover:underline"
        >
          {settings.phone_display}
        </a>{" "}
        or visit{" "}
        <Link href="/contact" className="underline hover:text-ink">
          Contact Us
        </Link>
        .
      </p>
    </div>
  );
}
