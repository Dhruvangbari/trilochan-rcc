import type { Metadata } from "next";
import { getQuotations, getSiteSettings } from "@/services/data-service";
import { AdminQuotationsManager } from "@/features/quotations/AdminQuotationsManager";

export const metadata: Metadata = {
  title: "Admin — Quotations",
  robots: { index: false, follow: false },
};

export default async function AdminQuotationsPage() {
  const [quotations, settings] = await Promise.all([
    getQuotations(),
    getSiteSettings(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
          Quotations
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Create, edit, print PDF quotations, and share them directly on
          WhatsApp. Quotations remain private to administrators.
        </p>
      </div>
      <AdminQuotationsManager
        initialQuotations={quotations}
        whatsappNumber={settings.whatsapp_number}
      />
    </div>
  );
}
