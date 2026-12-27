import type { Metadata } from "next";
import Link from "next/link";
import { getSiteSettings } from "@/services/data-service";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "General terms for using the Trilochan RCC website and product information.",
  alternates: { canonical: "/terms" },
};

export default async function TermsPage() {
  const settings = await getSiteSettings();

  return (
    <div className="container-site max-w-4xl pb-20 pt-10 sm:pt-14">
      <div className="mb-6 rounded-sm border border-amber-300 bg-status-order-bg px-4 py-3 text-xs leading-5 text-status-order-ink">
        <strong>Owner Verification Required:</strong> No GST details, refund
        policies, or legal guarantees are invented here. Please review and
        update this text with your business advisor before final launch.
      </div>

      <h1 className="text-display-fluid font-display font-bold text-ink">
        Terms &amp; Conditions
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        {settings.business_name} · {settings.address}
      </p>

      <div className="mt-8 space-y-6 rounded-sm border border-border bg-surface p-6 text-sm leading-7 text-ink-secondary sm:p-8">
        <section>
          <h2 className="font-display text-lg font-bold text-ink">
            1. Informational catalogue
          </h2>
          <p className="mt-2">
            This website displays product photos, categories, and enquiry tools
            for {settings.business_name}. It does not process online payments or
            create binding online purchase contracts.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-ink">
            2. Product photographs &amp; appearance
          </h2>
          <p className="mt-2">
            Actual cement and precast concrete colours, surface textures, and
            finishes may vary slightly between batches and screens. Style
            reference photos marked for verification should be confirmed
            directly with {settings.contact_person}.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-ink">
            3. Wall estimator disclaimer
          </h2>
          <p className="mt-2">
            The RCC Compound Wall Requirement Estimator provides rough planning
            figures only. It is not a structural engineering design tool and
            does not account for soil conditions, foundations, wind loads, or
            local site constraints.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-ink">
            4. External links
          </h2>
          <p className="mt-2">
            Buttons pointing to WhatsApp or Google Maps open third-party
            services governed by their own terms and privacy policies.
          </p>
        </section>
      </div>

      <p className="mt-6 text-xs text-ink-muted">
        See also:{" "}
        <Link href="/privacy-policy" className="underline hover:text-ink">
          Privacy Policy
        </Link>{" "}
        ·{" "}
        <Link href="/quotation-terms" className="underline hover:text-ink">
          Quotation &amp; Enquiry Terms
        </Link>
      </p>
    </div>
  );
}
