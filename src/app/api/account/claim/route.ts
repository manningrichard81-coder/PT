import { NextResponse } from "next/server";
import { ACCOUNT_COOKIE, ACCOUNT_COOKIE_OPTS, accountCookieValue } from "@/lib/account";
import { stripe, stripeReady } from "@/lib/stripe";

// Stripe sends the shopper here after paying. We confirm the session, remember
// the customer on this device, then show the thank-you page.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get("session_id");
  const done = new URL("/success", url);
  if (!id || !stripeReady()) return NextResponse.redirect(done);
  try {
    const s = await stripe().checkout.sessions.retrieve(id);
    const customer = typeof s.customer === "string" ? s.customer : s.customer?.id;
    if (s.status === "complete" && customer) {
      done.searchParams.set("plan", String(s.metadata?.plan ?? ""));
      const res = NextResponse.redirect(done);
      res.cookies.set(ACCOUNT_COOKIE, accountCookieValue(customer), ACCOUNT_COOKIE_OPTS);
      return res;
    }
  } catch (e) {
    console.error("claim error", e);
  }
  return NextResponse.redirect(done);
}
