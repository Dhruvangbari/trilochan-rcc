import type { Metadata } from "next";
import { AdminEnquiriesManager } from "@/features/enquiries/AdminEnquiriesManager";
import { getEnquiries } from "@/services/data-service";

export const metadata: Metadata = {
  title: "Bulk Orders",
  robots: { index: false, follow: false },
};

export default async function AdminBulkOrdersPage() {
  const enquiries = await getEnquiries();
  return (
    <AdminEnquiriesManager
      initialEnquiries={enquiries}
      defaultType="bulk"
      heading="Bulk Orders"
      description="Manage large project enquiries from builders, contractors, housing societies, industrial clients, and landscapers."
    />
  );
}
