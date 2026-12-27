import type { Metadata } from "next";
import { AdminEstimatorSettingsManager } from "@/features/estimator/AdminEstimatorSettingsManager";
import { getEstimatorSettings } from "@/services/data-service";

export const metadata: Metadata = {
  title: "Estimator Settings",
  robots: { index: false, follow: false },
};

export default async function AdminEstimatorPage() {
  const settings = await getEstimatorSettings();
  return <AdminEstimatorSettingsManager initialSettings={settings} />;
}
