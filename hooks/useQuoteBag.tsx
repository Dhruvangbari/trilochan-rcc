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

export interface QuoteBagItem {
  key: string;
  productId: string;
  slug: string;
  productName: string;
  variantLabel: string | null;
  imageUrl: string;
  quantity: string;
  notes?: string;
}

interface QuoteBagContextValue {
  items: QuoteBagItem[];
  favourites: string[]; // productIds
  compareIds: string[]; // productIds (max 3)
  recentlyViewed: string[]; // productIds (max 6)
  isOpen: boolean;
  totalCount: number;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  addItem: (
    item: Omit<QuoteBagItem, "key" | "quantity" | "notes">,
    quantity?: string,
    notes?: string
  ) => void;
  updateQuantity: (key: string, quantity: string) => void;
  updateNotes: (key: string, notes: string) => void;
  removeItem: (key: string) => void;
  clearBag: () => void;
  hasItem: (productId: string, variantLabel?: string | null) => boolean;
  toggleFavourite: (productId: string) => void;
  isFavourite: (productId: string) => boolean;
  toggleCompare: (productId: string) => void;
  isComparing: (productId: string) => boolean;
  clearCompare: () => void;
  trackRecentlyViewed: (productId: string) => void;
}

const KEYS = {
  basket: "trilochan_rcc_quote_basket_v2",
  favs: "trilochan_rcc_favourites_v1",
  compare: "trilochan_rcc_compare_v1",
  recent: "trilochan_rcc_recent_v1",
};

const QuoteBagContext = createContext<QuoteBagContextValue | null>(null);

function safeReadArray<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function QuoteBagProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<QuoteBagItem[]>([]);
  const [favourites, setFavourites] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const loadedItems = safeReadArray<QuoteBagItem>(KEYS.basket).filter(
      (e) => e && typeof e.key === "string" && typeof e.productName === "string"
    );
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(loadedItems);
    setFavourites(safeReadArray<string>(KEYS.favs).filter((x) => typeof x === "string"));
    setCompareIds(
      safeReadArray<string>(KEYS.compare)
        .filter((x) => typeof x === "string")
        .slice(0, 3)
    );
    setRecentlyViewed(
      safeReadArray<string>(KEYS.recent)
        .filter((x) => typeof x === "string")
        .slice(0, 6)
    );
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(KEYS.basket, JSON.stringify(items));
      window.localStorage.setItem(KEYS.favs, JSON.stringify(favourites));
      window.localStorage.setItem(KEYS.compare, JSON.stringify(compareIds));
      window.localStorage.setItem(KEYS.recent, JSON.stringify(recentlyViewed));
    } catch {
      // Ignore storage quota restrictions
    }
  }, [items, favourites, compareIds, recentlyViewed, hydrated]);

  const addItem = useCallback(
    (
      item: Omit<QuoteBagItem, "key" | "quantity" | "notes">,
      quantity = "1",
      notes = ""
    ) => {
      const key = `${item.productId}::${item.variantLabel ?? "default"}`;
      setItems((prev) => {
        if (prev.some((existing) => existing.key === key)) {
          return prev.map((existing) =>
            existing.key === key
              ? { ...existing, quantity: quantity || existing.quantity, notes: notes || existing.notes }
              : existing
          );
        }
        return [...prev, { ...item, key, quantity, notes }];
      });
    },
    []
  );

  const updateQuantity = useCallback((key: string, quantity: string) => {
    setItems((prev) => prev.map((item) => (item.key === key ? { ...item, quantity } : item)));
  }, []);

  const updateNotes = useCallback((key: string, notes: string) => {
    setItems((prev) => prev.map((item) => (item.key === key ? { ...item, notes } : item)));
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearBag = useCallback(() => setItems([]), []);

  const hasItem = useCallback(
    (productId: string, variantLabel?: string | null) =>
      items.some((e) => e.key === `${productId}::${variantLabel ?? "default"}`),
    [items]
  );

  const toggleFavourite = useCallback((productId: string) => {
    setFavourites((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }, []);

  const isFavourite = useCallback(
    (productId: string) => favourites.includes(productId),
    [favourites]
  );

  const toggleCompare = useCallback((productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) return prev.filter((id) => id !== productId);
      if (prev.length >= 3) return [...prev.slice(1), productId];
      return [...prev, productId];
    });
  }, []);

  const isComparing = useCallback(
    (productId: string) => compareIds.includes(productId),
    [compareIds]
  );

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const trackRecentlyViewed = useCallback((productId: string) => {
    setRecentlyViewed((prev) => {
      const next = [productId, ...prev.filter((id) => id !== productId)].slice(0, 6);
      if (next.length === prev.length && next.every((v, i) => v === prev[i])) return prev;
      return next;
    });
  }, []);

  const value = useMemo<QuoteBagContextValue>(
    () => ({
      items,
      favourites,
      compareIds,
      recentlyViewed,
      isOpen,
      totalCount: items.length,
      openDrawer: () => setIsOpen(true),
      closeDrawer: () => setIsOpen(false),
      toggleDrawer: () => setIsOpen((v) => !v),
      addItem,
      updateQuantity,
      updateNotes,
      removeItem,
      clearBag,
      hasItem,
      toggleFavourite,
      isFavourite,
      toggleCompare,
      isComparing,
      clearCompare,
      trackRecentlyViewed,
    }),
    [
      items,
      favourites,
      compareIds,
      recentlyViewed,
      isOpen,
      addItem,
      updateQuantity,
      updateNotes,
      removeItem,
      clearBag,
      hasItem,
      toggleFavourite,
      isFavourite,
      toggleCompare,
      isComparing,
      clearCompare,
      trackRecentlyViewed,
    ]
  );

  return <QuoteBagContext.Provider value={value}>{children}</QuoteBagContext.Provider>;
}

export function useQuoteBag(): QuoteBagContextValue {
  const ctx = useContext(QuoteBagContext);
  if (!ctx) throw new Error("useQuoteBag must be used within QuoteBagProvider.");
  return ctx;
}
