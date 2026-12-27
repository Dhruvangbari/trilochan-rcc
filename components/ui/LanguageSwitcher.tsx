"use client";

import { Globe } from "lucide-react";
import { localeLabels } from "@/locales";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/lib/utils/cn";
import type { Locale } from "@/types/database";

const LOCALES: Locale[] = ["en", "mr", "hi"];

export function LanguageSwitcher({
  tone = "light",
  className,
}: {
  tone?: "light" | "dark";
  className?: string;
}) {
  const { locale, setLocale, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t.common.language}
      className={cn(
        "inline-flex items-center gap-0.5 border p-0.5",
        tone === "dark"
          ? "border-border-inverse bg-charcoal-800/70"
          : "border-border-strong bg-surface",
        className
      )}
    >
      <Globe
        aria-hidden="true"
        className={cn(
          "mx-1.5 h-3.5 w-3.5",
          tone === "dark" ? "text-ink-inverse-muted" : "text-ink-muted"
        )}
      />
      {LOCALES.map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLocale(code)}
            aria-pressed={active}
            className={cn(
              "px-2 py-1 font-mono text-[10px] font-medium tracking-[0.06em] transition-colors",
              active
                ? "bg-accent-accessible text-accent-ink"
                : tone === "dark"
                  ? "text-ink-inverse-muted hover:text-ink-inverse"
                  : "text-ink-muted hover:text-ink"
            )}
          >
            {localeLabels[code].short}
          </button>
        );
      })}
    </div>
  );
}
