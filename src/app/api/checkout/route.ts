import { NextResponse } from "next/server";
import { priceCart, sanitizeCart, type Plan } from "@/lib/pricing";
import { stripe, stripeReady } from "@/lib/stripe";
import { cartSummary, toCheckoutLines } from "@/lib/stripe-lines";
import { SITE_URL } from "@/lib/site";
import { ensureStripeCustomer } from "@/lib/customer";
import { currentUser } from "@/lib/supabase/server";

export async function POST(req: Request) {
  if (!stripeReady()) {
    return NextResponse.json({ error: "Checkout isn't switched on yet. Payments are coming soon." }, { status: 503 });
  }
  let body: { lines?: unknown; plan?: unknown; email?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const plan: Plan = body.plan === "quarterly" || body.plan === "one-off" ? body.plan : "monthly";
  const lines = sanitizeCart(body.lines);
  if (!lines.length) return NextResponse.json({ error: "Your basket is empty." }, { status: 400 });

  // Prices are always recomputed here from the catalog.
  const priced = priceCart(lines, plan);
  const origin = req.headers.get("origin") || SITE_URL;
  const email = typeof body.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email) ? body.email : undefined;
  const metadata = { plan, cart: cartSummary(priced) };

  // Logged-in shoppers check out as their own Stripe customer so orders land in their history.
  const user = await currentUser().catch(() => null);
  const customer = user ? await ensureStripeCustomer(user, { create: true }).catch(() => null) : null;

  try {
    const session = await stripe().checkout.sessions.create({
      mode: priced.mode,
      line_items: toCheckoutLines(priced),
      ...(customer ? { customer, customer_update: { shipping: "auto" as const, name: "auto" as const } } : { customer_email: email }),
      ...(priced.mode === "payment"
        ? { ...(customer ? {} : { customer_creation: "always" as const }), payment_intent_data: { metadata } }
        : { subscription_data: { metadata } }),
      shipping_address_collection: { allowed_countries: ["AU"] },
      phone_number_collection: { enabled: true },
      allow_promotion_codes: true,
      billing_address_collection: "auto",
      metadata,
      success_url: `${origin}/api/account/claim?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cart`,
    });
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("checkout error", e);
    return NextResponse.json({ error: "Couldn't start checkout. Please try again." }, { status: 500 });
  }
}
