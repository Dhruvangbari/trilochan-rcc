"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { LANGUAGE_COOKIE_NAME } from "@/config/site";
import { getDictionary, normalizeLocale, type Dictionary } from "@/locales";
import type { Locale } from "@/types/database";

interface LanguageContextValue {
  locale: Locale;
  t: Dictionary;
  setLocale: (next: Locale) => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const STORAGE_KEY = "trilochan_rcc_locale";

function readCookieLocale(): Locale | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${LANGUAGE_COOKIE_NAME}=`));
  if (!match) return null;
  return normalizeLocale(decodeURIComponent(match.split("=")[1] ?? "en"));
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  // Hydrate saved preference after mount to prevent SSR/hydration mismatch
  useEffect(() => {
    try {
      const fromStorage = window.localStorage.getItem(STORAGE_KEY);
      const saved = fromStorage
        ? normalizeLocale(fromStorage)
        : (readCookieLocale() ?? "en");
      if (saved !== "en") {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLocaleState(saved);
      }
      document.documentElement.lang = saved;
    } catch {
      document.documentElement.lang = "en";
    }
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
      document.cookie = `${LANGUAGE_COOKIE_NAME}=${encodeURIComponent(
        next
      )}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
      document.documentElement.lang = next;
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      t: getDictionary(locale),
      setLocale,
    }),
    [locale, setLocale]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider.");
  }
  return ctx;
}
