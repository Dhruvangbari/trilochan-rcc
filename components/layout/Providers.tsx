"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { LanguageProvider } from "@/hooks/useLanguage";
import { QuoteBagProvider } from "@/hooks/useQuoteBag";
import { ToastProvider } from "@/hooks/useToast";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <LanguageProvider>
          <QuoteBagProvider>{children}</QuoteBagProvider>
        </LanguageProvider>
      </ToastProvider>
    </MotionConfig>
  );
}
