import type { Metadata } from "next";
import { AdminSettingsManager } from "@/features/settings/AdminSettingsManager";
import { getSiteSettings } from "@/services/data-service";

export const metadata: Metadata = {
  title: "Site Content & SEO",
  robots: { index: false, follow: false },
};

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();
  return <AdminSettingsManager initialSettings={settings} />;
}
