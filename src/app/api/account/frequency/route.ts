import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { currentCustomerId } from "@/lib/account";
import { PLAN_MONTHS, priceCart, type CartLine, type Plan } from "@/lib/pricing";
import { stripe } from "@/lib/stripe";

// Switch a subscription between monthly and 3-months-upfront billing.
// Every item is re-priced from the catalog for the new plan. The change takes
// effect today: unused time on the old plan is credited against the new bill.
export async function POST(req: Request) {
  const form = await req.formData();
  const subId = String(form.get("subscription") || "");
  const plan = form.get("plan") === "quarterly" ? "quarterly" : ("monthly" as Plan);
  const back = new URL("/account", req.url);
  const customer = await currentCustomerId();
  if (!customer) return NextResponse.redirect(back, 303);

  try {
    const s = stripe();
    const sub = await s.subscriptions.retrieve(subId, { expand: ["items.data.price.product"] });
    if (sub.customer !== customer) return NextResponse.redirect(back, 303);

    const items = sub.items.data;
    const meta = (it: Stripe.SubscriptionItem) => (it.price.product as Stripe.Product).metadata ?? {};
    const cart: CartLine[] = items
      .filter((it) => meta(it).type === "product" || meta(it).type === "bundle")
      .map((it) => ({ type: meta(it).type as CartLine["type"], sku: meta(it).sku, qty: it.quantity ?? 1 }));
    const priced = priceCart(cart, plan);
    const recurring = { interval: "month" as const, interval_count: PLAN_MONTHS[plan] };

    const update: Stripe.SubscriptionUpdateParams.Item[] = [];
    for (const it of items) {
      const m = meta(it);
      const product = (it.price.product as Stripe.Product).id;
      let unit: number | undefined;
      if (m.type === "shipping") unit = priced.shipping;
      else unit = priced.lines.find((l) => l.sku === m.sku && l.type === m.type && l.recurring)?.unit;
      if (unit === undefined) continue; // unknown item: leave it alone
      if (unit === 0) {
        update.push({ id: it.id, deleted: true });
        continue;
      }
      update.push({ id: it.id, quantity: it.quantity, price_data: { currency: "aud", product, unit_amount: unit, tax_behavior: "inclusive", recurring } });
    }
    if (priced.shipping > 0 && !items.some((it) => meta(it).type === "shipping")) {
      const ship = await s.products.create({ name: "Shipping", metadata: { sku: "SHIPPING", type: "shipping" } });
      update.push({ price_data: { currency: "aud", product: ship.id, unit_amount: priced.shipping, tax_behavior: "inclusive", recurring }, quantity: 1 });
    }

    await s.subscriptions.update(sub.id, {
      items: update,
      proration_behavior: "always_invoice",
      metadata: { ...sub.metadata, plan },
    });
    back.searchParams.set("switched", plan);
  } catch (e) {
    console.error("frequency switch error", e);
    back.searchParams.set("error", "switch");
  }
  return NextResponse.redirect(back, 303);
}
