"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { priceCart, sanitizeCart, type CartLine, type LineType, type Plan, type PricedCart } from "@/lib/pricing";

interface CartCtx {
  lines: CartLine[];
  plan: Plan;
  priced: PricedCart;
  count: number;
  setPlan: (p: Plan) => void;
  add: (type: LineType, sku: string, qty?: number) => void;
  setQty: (type: LineType, sku: string, qty: number) => void;
  remove: (type: LineType, sku: string) => void;
  clear: () => void;
  has: (type: LineType, sku: string) => boolean;
}

const Ctx = createContext<CartCtx | null>(null);
const KEY = "ip-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [plan, setPlan] = useState<Plan>("monthly");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || "{}");
      setLines(sanitizeCart(s.lines));
      if (s.plan === "monthly" || s.plan === "quarterly" || s.plan === "one-off") setPlan(s.plan);
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify({ lines, plan }));
  }, [lines, plan, loaded]);

  const add = useCallback((type: LineType, sku: string, qty = 1) => {
    setLines((ls) => {
      const i = ls.findIndex((l) => l.type === type && l.sku === sku);
      if (i >= 0) return ls.map((l, j) => (j === i ? { ...l, qty: Math.min(10, l.qty + qty) } : l));
      return [...ls, { type, sku, qty }];
    });
  }, []);
  const setQty = useCallback((type: LineType, sku: string, qty: number) => {
    setLines((ls) =>
      qty <= 0
        ? ls.filter((l) => !(l.type === type && l.sku === sku))
        : ls.map((l) => (l.type === type && l.sku === sku ? { ...l, qty: Math.min(10, qty) } : l)),
    );
  }, []);
  const remove = useCallback((type: LineType, sku: string) => setQty(type, sku, 0), [setQty]);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartCtx>(
    () => ({
      lines,
      plan,
      priced: priceCart(lines, plan),
      count: lines.reduce((n, l) => n + l.qty, 0),
      setPlan,
      add,
      setQty,
      remove,
      clear,
      has: (type, sku) => lines.some((l) => l.type === type && l.sku === sku),
    }),
    [lines, plan, add, setQty, remove, clear],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}
