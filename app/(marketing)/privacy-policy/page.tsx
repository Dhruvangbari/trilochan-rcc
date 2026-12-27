import type { Metadata } from "next";
import Link from "next/link";
import { getSiteSettings } from "@/services/data-service";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Trilochan RCC collects, stores, and uses enquiry information submitted through this website.",
  alternates: { canonical: "/privacy-policy" },
};

export default async function PrivacyPolicyPage() {
  const settings = await getSiteSettings();

  return (
    <div className="container-site max-w-4xl pb-20 pt-10 sm:pt-14">
      <div className="mb-6 rounded-sm border border-amber-300 bg-status-order-bg px-4 py-3 text-xs leading-5 text-status-order-ink">
        <strong>Owner Verification Required:</strong> Please review this draft
        privacy policy before final public launch and update contact/legal
        details as needed.
      </div>

      <h1 className="text-display-fluid font-display font-bold text-ink">
        Privacy Policy
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        Applies to {settings.business_name} ({settings.business_name_mr}) ·{" "}
        {settings.address}
      </p>

      <div className="mt-8 space-y-6 rounded-sm border border-border bg-surface p-6 text-sm leading-7 text-ink-secondary sm:p-8">
        <section>
          <h2 className="font-display text-lg font-bold text-ink">
            1. Information you share with us
          </h2>
          <p className="mt-2">
            When you submit an enquiry or bulk order form on this website, we
            collect the details you choose to provide: your name, mobile number,
            optional email address, product requirement, quantity, optional
            project location, target date, and message.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-ink">
            2. How we use your information
          </h2>
          <p className="mt-2">
            Your enquiry details are used solely to respond to your quotation
            request, discuss product availability or sizes, and coordinate with
            you regarding your order. We do not sell customer information to
            third parties.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-ink">
            3. Browser storage (No login required)
          </h2>
          <p className="mt-2">
            To make browsing easier, your Quotation Basket, saved Favourites,
            Comparison list, Recently Viewed products, and selected language
            (English, Marathi, or Hindi) are stored locally in your own browser
            using <code>localStorage</code> and a simple language preference
            cookie. You can clear these anytime in your browser settings.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-ink">
            4. Storage &amp; access control
          </h2>
          <p className="mt-2">
            Submitted enquiries are kept private and accessible only to
            authorized administrators of {settings.business_name}. We apply
            database access rules (Row Level Security) and server-side validation
            to protect stored requests.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-ink">
            5. Basic anonymous website statistics
          </h2>
          <p className="mt-2">
            We record simple anonymous event counts (page views, product views,
            WhatsApp button clicks, and estimator usage) without advertising
            trackers or personal identifiers.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-ink">
            6. Contact for data requests
          </h2>
          <p className="mt-2">
            To ask about or request deletion of an enquiry you submitted, please
            contact {settings.contact_person} at{" "}
            <a
              href={`tel:${settings.phone_e164}`}
              className="font-semibold text-accent-accessible hover:underline"
            >
              {settings.phone_display}
            </a>
            .
          </p>
        </section>
      </div>

      <p className="mt-6 text-xs text-ink-muted">
        See also:{" "}
        <Link href="/terms" className="underline hover:text-ink">
          Terms &amp; Conditions
        </Link>{" "}
        ·{" "}
        <Link href="/quotation-terms" className="underline hover:text-ink">
          Quotation &amp; Enquiry Terms
        </Link>
      </p>
    </div>
  );
}
