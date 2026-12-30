import type { Metadata } from "next";
import { VisitsManager } from "@/features/admin/VisitsManager";
import { getVisitEnquiries } from "@/services/showroom-service";

export const metadata: Metadata = {
  title: "Admin — Visit Enquiries",
  robots: { index: false, follow: false },
};

export default async function AdminVisitsPage() {
  const visits = await getVisitEnquiries();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">
          Shop Visit Enquiries
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Customer visit notes submitted from <code>/visit</code>. These are private
          and are NOT confirmed appointments until you follow up.
        </p>
      </div>
      <VisitsManager initial={visits} />
    </div>
  );
}
