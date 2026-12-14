// Shared pricing. Runs in the browser for display and on the server for
// checkout, so the server never trusts prices sent by the browser.
import { bundleBySku, productBySku, type Product } from "@/data/catalog";

export type Plan = "monthly" | "quarterly" | "one-off";
export type LineType = "product" | "bundle";

export interface CartLine {
  type: LineType;
  sku: string;
  qty: number;
}

export interface PricedLine {
  type: LineType;
  sku: string;
  name: string;
  qty: number;
  unit: number; // cents per billing cycle (recurring) or once (one-off)
  list: number; // cents at full one-off list price for the same period
  recurring: boolean;
  description?: string;
}

export interface PricedCart {
  plan: Plan;
  lines: PricedLine[];
  recurringSubtotal: number; // cents per cycle
  oneTimeSubtotal: number; // cents on first order only
  shipping: number; // cents per delivery
  shippingRecurring: boolean;
  firstCharge: number;
  savings: number; // vs list, first charge
  stackApplied: boolean;
  mode: "subscription" | "payment";
}

export const PLAN_LABELS: Record<Plan, string> = {
  monthly: "Monthly subscription",
  quarterly: "3 months upfront",
  "one-off": "One-off order",
};
export const PLAN_MONTHS: Record<Plan, number> = { monthly: 1, quarterly: 3, "one-off": 1 };

export const STACK_MIN = 3;
export const STACK_EXTRA = 0.1;
export const MAX_DISCOUNT = 0.25;
export const SHIPPING_CENTS = 995;
export const FREE_SHIPPING_CENTS = 9900;

const c = (aud: number) => Math.round(aud * 100);

export function productUnit(p: Product, plan: Plan): { unit: number; list: number; recurring: boolean } {
  if (!p.subscribable || plan === "one-off" || p.price_aud_monthly_sub == null) {
    return { unit: c(p.price_aud), list: c(p.price_aud), recurring: false };
  }
  if (plan === "quarterly") {
    return { unit: c(p.price_aud_3_month_upfront ?? p.price_aud * 3), list: c(p.price_aud * 3), recurring: true };
  }
  return { unit: c(p.price_aud_monthly_sub), list: c(p.price_aud), recurring: true };
}

export function sanitizeCart(lines: unknown): CartLine[] {
  if (!Array.isArray(lines)) return [];
  const out: CartLine[] = [];
  for (const l of lines.slice(0, 60)) {
    if (!l || typeof l !== "object") continue;
    const { type, sku, qty } = l as Record<string, unknown>;
    if ((type !== "product" && type !== "bundle") || typeof sku !== "string") continue;
    const q = Math.max(1, Math.min(10, Math.floor(Number(qty) || 1)));
    if (type === "product" && !productBySku(sku)) continue;
    if (type === "bundle" && !bundleBySku(sku)) continue;
    out.push({ type, sku, qty: q });
  }
  return out;
}

export function priceCart(cart: CartLine[], plan: Plan): PricedCart {
  const lines: PricedLine[] = [];

  // Build-your-own stack discount: 3+ subscribable single products on a subscription.
  const stackUnits = cart
    .filter((l) => l.type === "product" && productBySku(l.sku)?.subscribable)
    .reduce((n, l) => n + l.qty, 0);
  const stackApplied = plan !== "one-off" && stackUnits >= STACK_MIN;

  for (const l of cart) {
    if (l.type === "product") {
      const p = productBySku(l.sku);
      if (!p) continue;
      let { unit, list, recurring } = productUnit(p, plan);
      if (stackApplied && recurring) {
        unit = Math.max(Math.round(unit * (1 - STACK_EXTRA)), Math.round(list * (1 - MAX_DISCOUNT)));
      }
      lines.push({ type: "product", sku: p.sku, name: p.name, qty: l.qty, unit, list, recurring, description: p.size });
    } else {
      const b = bundleBySku(l.sku);
      if (!b) continue;
      const recurring = plan !== "one-off";
      const unit = plan === "quarterly" ? c(b.price_aud_3_month_upfront) : plan === "monthly" ? c(b.price_aud_monthly_sub) : c(b.value_aud);
      const list = c(b.value_aud) * (plan === "quarterly" ? 3 : 1);
      const contents = b.items
        .map((i) => `${i.qty > 1 ? i.qty + " x " : ""}${productBySku(i.sku)?.name ?? i.sku}`)
        .join(", ");
      lines.push({ type: "bundle", sku: b.sku, name: b.name, qty: l.qty, unit, list, recurring, description: contents });
    }
  }

  const recurringSubtotal = lines.filter((l) => l.recurring).reduce((s, l) => s + l.unit * l.qty, 0);
  const oneTimeSubtotal = lines.filter((l) => !l.recurring).reduce((s, l) => s + l.unit * l.qty, 0);
  const mode = recurringSubtotal > 0 ? "subscription" : "payment";

  // Shipping is per delivery. Quarterly plans ship 3 months in one box.
  const firstBox = recurringSubtotal + oneTimeSubtotal;
  const repeatBox = recurringSubtotal;
  let shipping = 0;
  let shippingRecurring = false;
  if (lines.length) {
    if (mode === "subscription") {
      shippingRecurring = true;
      shipping = repeatBox >= FREE_SHIPPING_CENTS ? 0 : SHIPPING_CENTS;
    } else {
      shipping = firstBox >= FREE_SHIPPING_CENTS ? 0 : SHIPPING_CENTS;
    }
  }

  const firstCharge = firstBox + shipping;
  const listTotal = lines.reduce((s, l) => s + l.list * l.qty, 0);
  return {
    plan,
    lines,
    recurringSubtotal,
    oneTimeSubtotal,
    shipping,
    shippingRecurring,
    firstCharge,
    savings: Math.max(0, listTotal - firstBox),
    stackApplied,
    mode,
  };
}

export const aud = (cents: number) =>
  new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" }).format(cents / 100);
