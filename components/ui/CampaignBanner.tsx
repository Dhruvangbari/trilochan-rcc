import { Sparkles } from "lucide-react";
import type { Campaign } from "@/types/database";

const THEME_STYLES: Record<Campaign["theme"], string> = {
  none: "bg-charcoal-900 text-concrete-50",
  diwali: "bg-[#3B1C12] text-[#FDE68A]",
  ganesh: "bg-[#4A1812] text-[#FFEDD5]",
  gudi_padwa: "bg-[#1A3321] text-[#ECFCCB]",
  new_year: "bg-[#172033] text-[#E0F2FE]",
};

/**
 * Date-bounded festival theme / verified in-store offer banner.
 * Automatically hidden when no active admin-approved campaign exists.
 */
export function CampaignBanner({ campaign }: { campaign: Campaign | null }) {
  if (!campaign) return null;
  const styleClass = THEME_STYLES[campaign.theme] ?? THEME_STYLES.none;

  return (
    <div
      className={`no-print border-b border-black/10 px-4 py-2.5 text-center text-xs sm:text-sm ${styleClass}`}
      style={campaign.accent_hex ? { borderBottomColor: campaign.accent_hex } : undefined}
    >
      <div className="container-site flex flex-wrap items-center justify-center gap-2">
        <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="font-semibold">{campaign.banner_text}</span>
        {campaign.offer_details ? (
          <span className="opacity-90">· {campaign.offer_details}</span>
        ) : null}
      </div>
    </div>
  );
}
