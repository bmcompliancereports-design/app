"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = {
  key: string;
  productId: string;
  variantId: number;
  qty: number;
  occasion: string;
  greeting: string;
  /** Display snapshot only. The server re-prices every line. */
  productName: string;
  variantLabel: string;
  unitCents: number;
  assetId: string;
};

type CartCtx = {
  items: CartItem[];
  ready: boolean;
  count: number;
  add: (item: Omit<CartItem, "key">) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "mernels-concept-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from storage once
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, ready]);

  const add = useCallback((item: Omit<CartItem, "key">) => {
    setItems((prev) => {
      const same = prev.find(
        (p) => p.variantId === item.variantId && p.greeting === item.greeting && p.occasion === item.occasion,
      );
      if (same) return prev.map((p) => (p === same ? { ...p, qty: Math.min(10, p.qty + item.qty) } : p));
      return [...prev, { ...item, key: `${item.variantId}-${Date.now().toString(36)}` }];
    });
  }, []);
  const setQty = useCallback(
    (key: string, qty: number) =>
      setItems((prev) => prev.map((p) => (p.key === key ? { ...p, qty: Math.max(1, Math.min(10, qty)) } : p))),
    [],
  );
  const remove = useCallback((key: string) => setItems((prev) => prev.filter((p) => p.key !== key)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({ items, ready, count: items.reduce((s, i) => s + i.qty, 0), add, setQty, remove, clear }),
    [items, ready, add, setQty, remove, clear],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}
