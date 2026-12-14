import { NextResponse } from "next/server";
import { currentCustomerId } from "@/lib/account";
import { stripe, stripeReady } from "@/lib/stripe";
import { SITE_URL } from "@/lib/site";

// Opens Stripe's hosted customer portal (card, address, invoices, cancel).
export async function POST(req: Request) {
  const customer = await currentCustomerId();
  const origin = req.headers.get("origin") || SITE_URL;
  if (!customer || !stripeReady()) {
    const login = process.env.NEXT_PUBLIC_STRIPE_PORTAL_LOGIN_URL;
    return NextResponse.redirect(login || new URL("/account", req.url), 303);
  }
  const s = await stripe().billingPortal.sessions.create({ customer, return_url: `${origin}/account` });
  return NextResponse.redirect(s.url, 303);
}
