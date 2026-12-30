"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";

const SESSION_KEY = "trilochan_rcc_intro_shown_v1";

/**
 * Lightweight, non-blocking branded concrete reveal shown once per browser
 * session. Immediately fades out after hydration — never uses fake progress
 * percentages or artificial delays.
 */
export function BrandedLoader() {
  const reduced = useReducedMotionSafe();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reduced || typeof window === "undefined") return;
    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === "1") return;
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVisible(true);
    const raf = window.requestAnimationFrame(() => {
      const timer = window.setTimeout(() => setVisible(false), 620);
      return () => window.clearTimeout(timer);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [reduced]);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          role="presentation"
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="no-print pointer-events-none fixed inset-0 z-[200] flex flex-col items-center justify-center bg-charcoal-950 text-white"
        >
          <motion.div
            initial={{ scale: 0.88, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center"
          >
            <div className="grid h-12 w-12 grid-cols-2 gap-1 rounded-sm border border-charcoal-700 bg-charcoal-900 p-2">
              <span className="col-span-2 h-3 bg-concrete-50" />
              <span className="h-3 bg-accent" />
              <span className="h-3 bg-concrete-50" />
            </div>
            <p className="mt-4 font-display text-xl font-bold tracking-tight text-concrete-50">
              Trilochan RCC
            </p>
            <p className="mt-1 font-mono text-[10px] tracking-[0.2em] text-ink-inverse-muted uppercase">
              Boisar East · Palghar
            </p>
            <div className="mt-5 h-0.5 w-28 overflow-hidden bg-charcoal-800">
              <div className="animate-loader-bar h-full w-1/2 bg-accent" />
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
