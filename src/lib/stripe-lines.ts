import "server-only";
import type Stripe from "stripe";
import { PLAN_MONTHS, type Plan, type PricedCart } from "./pricing";

// Turns a priced cart into Stripe line items. Each line carries the SKU in
// product metadata so the account page can re-price on a frequency switch.
export function toCheckoutLines(priced: PricedCart): Stripe.Checkout.SessionCreateParams.LineItem[] {
  const recurring = (plan: Plan) => ({ interval: "month" as const, interval_count: PLAN_MONTHS[plan] });
  const items: Stripe.Checkout.SessionCreateParams.LineItem[] = priced.lines.map((l) => ({
    quantity: l.qty,
    price_data: {
      currency: "aud",
      unit_amount: l.unit,
      tax_behavior: "inclusive",
      product_data: {
        name: l.name,
        description: l.description?.slice(0, 300) || undefined,
        metadata: { sku: l.sku, type: l.type },
      },
      ...(l.recurring ? { recurring: recurring(priced.plan) } : {}),
    },
  }));
  if (priced.shipping > 0) {
    items.push({
      quantity: 1,
      price_data: {
        currency: "aud",
        unit_amount: priced.shipping,
        tax_behavior: "inclusive",
        product_data: { name: "Shipping", metadata: { sku: "SHIPPING", type: "shipping" } },
        ...(priced.shippingRecurring ? { recurring: recurring(priced.plan) } : {}),
      },
    });
  }
  return items;
}

export function cartSummary(priced: PricedCart) {
  return priced.lines.map((l) => `${l.qty}x${l.sku}`).join(",").slice(0, 490);
}
