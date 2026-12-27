"use client";

import { useEffect } from "react";

export function AnalyticsPing({
  eventType,
  path,
  label,
}: {
  eventType: "page_view" | "product_view" | "whatsapp_click" | "estimator_use";
  path: string;
  label?: string;
}) {
  useEffect(() => {
    try {
      void fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event_type: eventType, path, label: label ?? null }),
        keepalive: true,
      });
    } catch {
      // Never disturb user experience if analytics fail
    }
  }, [eventType, path, label]);

  return null;
}
