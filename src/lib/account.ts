import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { ensureStripeCustomer } from "./customer";
import { authReady } from "./supabase/env";
import { currentUser } from "./supabase/server";

// The account cookie holds the Stripe customer id, signed so it can't be forged.
// It is set after a completed checkout on this device.
const COOKIE = "ip_acct";
const secret = () => createHmac("sha256", process.env.STRIPE_SECRET_KEY || "dev").update("ip-account-cookie-v1").digest();
const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("base64url");

export function accountCookieValue(customerId: string) {
  return `${customerId}.${sign(customerId)}`;
}
export function verifyAccountCookie(value: string | undefined): string | null {
  if (!value) return null;
  const i = value.lastIndexOf(".");
  if (i < 1) return null;
  const id = value.slice(0, i);
  const a = Buffer.from(value.slice(i + 1));
  const b = Buffer.from(sign(id));
  return a.length === b.length && timingSafeEqual(a, b) ? id : null;
}
// With accounts switched on (Supabase), the logged-in user's linked Stripe
// customer wins. Without them, fall back to the device cookie set after checkout.
export async function currentCustomerId(): Promise<string | null> {
  if (authReady()) {
    const user = await currentUser();
    return user ? ensureStripeCustomer(user, { create: false }) : null;
  }
  return verifyAccountCookie((await cookies()).get(COOKIE)?.value);
}
export const ACCOUNT_COOKIE = COOKIE;
export const ACCOUNT_COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 365,
};
