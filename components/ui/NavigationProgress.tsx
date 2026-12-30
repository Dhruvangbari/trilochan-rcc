"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * Lightweight top navigation progress indicator that reacts immediately when
 * an internal link is clicked and clears once the Next.js route settles.
 */
export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [navigating, setNavigating] = useState(false);

  useEffect(() => {
    // Route changed — navigation completed
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNavigating(false);
  }, [pathname, searchParams]);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = (event.target as HTMLElement | null)?.closest("a");
      if (!target) return;
      const href = target.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("http") ||
        href.startsWith("tel:") ||
        href.startsWith("mailto:") ||
        target.target === "_blank"
      ) {
        return;
      }
      if (href === pathname) return;
      setNavigating(true);
    }

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [pathname]);

  if (!navigating) return null;

  return (
    <div
      role="progressbar"
      aria-label="Loading page"
      className="no-print pointer-events-none fixed left-0 right-0 top-0 z-[150] h-0.5 overflow-hidden bg-accent-soft"
    >
      <div className="animate-nav-progress h-full w-1/3 bg-accent-accessible" />
    </div>
  );
}
