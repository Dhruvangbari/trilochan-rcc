import type { Metadata } from "next";
import { CampaignsManager } from "@/features/admin/CampaignsManager";
import { getCampaigns } from "@/services/showroom-service";

export const metadata: Metadata = {
  title: "Admin — Campaigns",
  robots: { index: false, follow: false },
};

export default async function AdminCampaignsPage() {
  const campaigns = await getCampaigns({ includeInactive: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">
          Festival Themes &amp; Verified Offers
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Create date-bounded homepage banners for genuine in-store offers or
          festival greetings. Expired campaigns hide automatically.
        </p>
      </div>
      <CampaignsManager initial={campaigns} />
    </div>
  );
}
