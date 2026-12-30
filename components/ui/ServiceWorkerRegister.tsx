"use client";

import { useEffect } from "react";

/**
 * Registers the static-asset-only service worker in production builds.
 * Private /admin, /api, and Supabase requests are bypassed inside /sw.js.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      typeof window === "undefined" ||
      !("serviceWorker" in navigator)
    ) {
      return;
    }

    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Ignore registration failures in restricted browsers
    });
  }, []);

  return null;
}
