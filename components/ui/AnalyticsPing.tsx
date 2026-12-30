"use client";

import { useEffect } from "react";
import type { AnalyticsEventType } from "@/types/database";

function detectDeviceType(): "mobile" | "tablet" | "desktop" {
  if (typeof window === "undefined") return "desktop";
  if (window.innerWidth < 640) return "mobile";
  if (window.innerWidth < 1024) return "tablet";
  return "desktop";
}

export function trackShowroomEvent(
  eventType: AnalyticsEventType,
  path: string,
  label?: string
) {
  try {
    void fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event_type: eventType,
        path,
        label: label ?? null,
        device_type: detectDeviceType(),
      }),
      keepalive: true,
    });
  } catch {
    // Never disturb user experience if analytics fail
  }
}

export function AnalyticsPing({
  eventType,
  path,
  label,
}: {
  eventType: AnalyticsEventType;
  path: string;
  label?: string;
}) {
  useEffect(() => {
    trackShowroomEvent(eventType, path, label);
  }, [eventType, path, label]);

  return null;
}
