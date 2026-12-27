import type { Metadata } from "next";
import { AdminEnquiriesManager } from "@/features/enquiries/AdminEnquiriesManager";
import { getEnquiries } from "@/services/data-service";

export const metadata: Metadata = {
  title: "Manage Enquiries",
  robots: { index: false, follow: false },
};

export default async function AdminEnquiriesPage() {
  const enquiries = await getEnquiries();
  return <AdminEnquiriesManager initialEnquiries={enquiries} />;
}
