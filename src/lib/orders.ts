import "server-only";
import type Stripe from "stripe";
import { sanitizeCart, type CartLine, type Plan } from "./pricing";
import { stripe } from "./stripe";

export interface OrderSummary {
  id: string;
  date: number;
  total: number;
  plan: Plan;
  items: { name: string; qty: number }[];
  reorder: CartLine[];
}

// Completed checkouts for a customer, newest first, with what's needed to reorder.
export async function listOrders(customer: string, limit = 12): Promise<OrderSummary[]> {
  const s = stripe();
  const sessions = (await s.checkout.sessions.list({ customer, status: "complete", limit })).data;
  return Promise.all(
    sessions.map(async (cs) => {
      const items = (await s.checkout.sessions.listLineItems(cs.id, { limit: 50, expand: ["data.price.product"] })).data;
      const reorder = sanitizeCart(
        items
          .map((li) => {
            const m = ((li.price?.product as Stripe.Product | undefined)?.metadata ?? {}) as Record<string, string>;
            return m.type === "product" || m.type === "bundle" ? { type: m.type, sku: m.sku, qty: li.quantity ?? 1 } : null;
          })
          .filter(Boolean),
      );
      const p = cs.metadata?.plan;
      return {
        id: cs.id,
        date: cs.created,
        total: cs.amount_total ?? 0,
        plan: p === "quarterly" || p === "one-off" ? p : "monthly",
        items: items.map((li) => ({ name: li.description ?? "Item", qty: li.quantity ?? 1 })),
        reorder,
      } satisfies OrderSummary;
    }),
  );
}

export async function listInvoices(customer: string, limit = 12) {
  return (await stripe().invoices.list({ customer, limit })).data.filter((i) => i.status === "paid" || i.status === "open");
}
