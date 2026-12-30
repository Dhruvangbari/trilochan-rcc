import type { ShopHoursSchedule } from "@/types/database";

/**
 * Pure IST shop open/closed check.
 * Returns null when the owner has not configured verified hours.
 */
export function getShopOpenStatus(
  schedule?: ShopHoursSchedule | null
): { isOpen: boolean; label: string } | null {
  if (!schedule || Object.keys(schedule).length === 0) return null;
  const now = new Date();
  const ist = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const dayKeys = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;
  const dayKey = dayKeys[ist.getDay()];
  const dayCfg = schedule[dayKey];
  if (!dayCfg) return null;
  if (dayCfg.closed) return { isOpen: false, label: "Closed Today" };
  const [oh, om] = dayCfg.open.split(":").map(Number);
  const [ch, cm] = dayCfg.close.split(":").map(Number);
  if ([oh, om, ch, cm].some((n) => Number.isNaN(n))) return null;
  const curMin = ist.getHours() * 60 + ist.getMinutes();
  const openMin = oh * 60 + om;
  const closeMin = ch * 60 + cm;
  const isOpen = curMin >= openMin && curMin < closeMin;
  return {
    isOpen,
    label: isOpen
      ? `Open Now · Closes ${dayCfg.close}`
      : `Closed Now · Hours ${dayCfg.open}–${dayCfg.close}`,
  };
}
