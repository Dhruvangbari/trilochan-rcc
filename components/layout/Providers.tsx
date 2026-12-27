"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { LanguageProvider } from "@/hooks/useLanguage";
import { QuoteBagProvider } from "@/hooks/useQuoteBag";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <QuoteBagProvider>{children}</QuoteBagProvider>
      </LanguageProvider>
    </MotionConfig>
  );
}
